# cPanel / Passenger deployment and stale-app cleanup

This is the server runbook for LibraryHub. It detaches a stale cPanel
registration and its Passenger config; it never edits another application's
source.

Set the real paths first. `APP` is the domain being freed, `OLD_APP` is the
old application's source, and `LIBRARYHUB_APP` is the app to keep.

```bash
USER_HOME=/home/<user>
DOMAIN=<domain>
APP="$USER_HOME/$DOMAIN"
OLD_APP="$USER_HOME/repositories/<old-app>"
LIBRARYHUB_DOMAIN=<libraryhub-domain>
LIBRARYHUB_APP="$USER_HOME/$LIBRARYHUB_DOMAIN"
```

## 1. Verify the real path and registration

```bash
whoami
ls -ld "$APP" "$OLD_APP" "$LIBRARYHUB_APP"
readlink -f "$APP" "$OLD_APP" "$LIBRARYHUB_APP"
namei -l "$APP"
test -L "$APP" && echo "APP is a symlink -> $(readlink -f "$APP")"

grep -rl --include='.htaccess' 'PassengerAppRoot' "$USER_HOME" 2>/dev/null
grep -nE 'Passenger(AppRoot|BaseURI|Nodejs|StartupFile|AppType)' \
  "$APP/.htaccess" 2>/dev/null
```

List the registered Node.js apps and record the old app's `app_root`:

```bash
cloudlinux-selector get --json --interpreter nodejs | python3 -m json.tool
# If the command is not on PATH:
/usr/sbin/cloudlinux-selector get --json --interpreter nodejs | python3 -m json.tool
# End-user proxy on some hosts:
/bin/cagefs_enter.proxied /usr/sbin/cloudlinux-selector --json get \
  --interpreter nodejs | python3 -m json.tool
```

Check Git deployments too, because a deployment can keep copying the old app
into the freed folder even after the Node.js app is gone:

```bash
find "$USER_HOME/repositories" -maxdepth 3 -name .git -type d -printf '%h\n' 2>/dev/null
for f in "$USER_HOME"/repositories/*/.cpanel.yml; do
  [ -f "$f" ] && { echo "== $f"; sed -n '1,120p' "$f"; }
done
grep -RIn 'DEPLOYPATH' "$USER_HOME"/repositories/*/.cpanel.yml 2>/dev/null
```

## 2. Back up before changing anything

```bash
umask 077
STAMP=$(date +%Y%m%d-%H%M%S)
BK="$USER_HOME/backups/$STAMP"
mkdir -p "$BK"
chmod 700 "$BK"

REAL_APP=$(readlink -f "$APP")
cp -a "$REAL_APP/.htaccess" "$BK/app.htaccess" 2>/dev/null || true
tar -czf "$BK/app-files.tgz" -C "$USER_HOME" \
  --exclude="$DOMAIN/node_modules" --exclude="$DOMAIN/.next" "$DOMAIN"
tar -czf "$BK/old-app-files.tgz" -C "$USER_HOME/repositories" \
  --exclude="<old-app>/node_modules" --exclude="<old-app>/.next" "<old-app>"
grep -rl --include='.htaccess' 'PassengerAppRoot' "$USER_HOME" 2>/dev/null \
  > "$BK/passenger-htaccess.list"
tar -czf "$BK/passenger-htaccess.tgz" -P -T "$BK/passenger-htaccess.list" \
  2>/dev/null || true
cp -a "$OLD_APP/.cpanel.yml" "$BK/" 2>/dev/null || true
cloudlinux-selector get --json --interpreter nodejs \
  > "$BK/node-apps.json" 2>&1 || true
chmod 600 "$BK"/* 2>/dev/null || true
ls -l "$BK"
```

The passenger `.htaccess` archive uses absolute names; restore a copy with
`tar -xPzf`. If a backup can contain `.env` secrets, keep the `700`/`600`
permissions.

## 3. Detach the old app

Do not change only the Application URL when the old app's registered
`app_root` is the freed domain or its symlink: cPanel would keep the app rooted
at the link that step 4 removes.

**If `app_root` is the old app's real folder** (`repositories/<old-app>`):

1. Create the old app's new subdomain in cPanel → Domains.
2. Setup Node.js App → old app → Edit.
3. Change only **Application URL** to the new subdomain; keep the same
   Application root and startup file.
4. Save.

**If `app_root` is the freed domain path or a symlink to the old source:**

1. Setup Node.js App → old app → Stop → **Unregister**. Do not use Destroy.
2. Recreate the freed domain as a real folder (step 4).
3. If the old app must stay online, create a new Node.js app for it with:
   - Application root: `repositories/<old-app>` (the real folder, not the old
     domain symlink)
   - Application URL: its new subdomain
   - The same startup file and environment it used before
4. Save, then start it.

If the old app's files actually live in the freed domain's real folder rather
than `repositories/<old-app>`, do not register a root that does not contain
them. Back up and move the source to `repositories/<old-app>` first, or use a
different LibraryHub domain and leave that folder to the old app.

cPanel Unregister removes the application configuration but keeps the
application files. If it also removes the virtualenv or `node_modules` link,
re-register the app and reinstall its dependencies. Verify:

```bash
test -d "$OLD_APP" && echo 'old app files preserved'
cloudlinux-selector get --json --interpreter nodejs | python3 -m json.tool
```

## 4. Break the symlink safely

Run this only after the old app is stopped or unregistered:

```bash
if [ -L "$APP" ]; then
  rm "$APP"          # removes the link only, not its target
fi
mkdir -p "$APP"
chown <user>:<user> "$APP"
chmod 755 "$APP"
```

Never run `rm -rf "$APP"` while `$APP` is a symlink; that deletes the old
app's source. If `$APP` is a real directory, leave its files in place; the
LibraryHub copy merges into it (back it up first).

## 5. Remove the stale Passenger config

Only remove config that belongs to the freed domain or a document root that
still points at the old app. Do not edit the old app's own source `.htaccess`.

```bash
if [ -L "$APP" ]; then
  echo "REFUSING: $APP is still a symlink (run step 4 first)" >&2
  exit 1
fi
for f in "$APP/.htaccess" "$USER_HOME/public_html/.htaccess"; do
  [ -f "$f" ] || continue
  grep -q 'PassengerAppRoot' "$f" || continue
  root=$(sed -n 's/^[[:space:]]*PassengerAppRoot[[:space:]]*//p' "$f" \
    | tail -n 1 | tr -d '"')
  case "$root" in
    "$APP"|"$USER_HOME/$DOMAIN"|"$REAL_APP")
      cp -a "$f" "$f.bak.$STAMP"
      if grep -q 'CLOUDLINUX PASSENGER CONFIGURATION BEGIN' "$f"; then
        sed -i '/CLOUDLINUX PASSENGER CONFIGURATION BEGIN/,/CLOUDLINUX PASSENGER CONFIGURATION END/d' "$f"
      else
        sed -i '/^[[:space:]]*Passenger\(AppRoot\|BaseURI\|Nodejs\|StartupFile\|AppType\)/d' "$f"
      fi
      grep -q '[^[:space:]]' "$f" || rm -f "$f"
      echo "cleaned $f"
      ;;
  esac
done
```

`$REAL_APP` is included because the stale block may name the symlink target.
If a Passenger block lives in another document root, inspect it with:

```bash
while IFS= read -r f; do
  echo "== $f"
  grep -nE 'PassengerAppRoot|CLOUDLINUX PASSENGER' "$f"
done < "$BK/passenger-htaccess.list"
```

Then remove only the matching block from that file using the same branch.

## 6. Stop the old Git deployment

If a `.cpanel.yml` `DEPLOYPATH` still targets the freed folder, it will keep
copying the old app there. Back it up, then either delete the copy tasks or
repoint them to the old app's own document root:

```bash
cd "$OLD_APP"
cp -a .cpanel.yml "$BK/old-app.cpanel.yml"
sed -i '/DEPLOYPATH/d; /\/bin\/cp/d' .cpanel.yml
# Or repoint instead:
# sed -i 's#^\([[:space:]]*- export DEPLOYPATH=\).*#\1'"$USER_HOME/<old-app-domain>"'#' .cpanel.yml
git add .cpanel.yml
git commit -m "deploy: stop copying old app into freed domain"
git push
```

In cPanel → Git Version Control, run **Update from Remote** and **Deploy HEAD
Commit** for that repository. If it is only a deployment clone, remove it from
Git Version Control instead. Do not leave the deploy path pointing at the
freed domain.

## 7. Re-save the LibraryHub app

Setup Node.js App → the LibraryHub app → Edit:

- Application root: `<libraryhub-domain>` (relative; cPanel shows the absolute
  path)
- Application URL: `<libraryhub-domain>`
- Application startup file: `app.cjs`
- Save.

Do not delete its Passenger block first. cPanel writes the block on Save.
Inspect after saving:

```bash
grep -nE 'Passenger(AppRoot|BaseURI|StartupFile)' \
  "$LIBRARYHUB_APP/.htaccess"
```

The root must be `$LIBRARYHUB_APP` and the startup file `app.cjs`. If Save
leaves a duplicate or stale block, back up the file and remove only the old
block, then Save again.

## 8. Build, restart and verify

Install and build only if source changed: Application mode Development → Run
NPM Install → Application mode Production → run `build`. Never run `npm ci` in
the cPanel app root.

```bash
mkdir -p "$LIBRARYHUB_APP/tmp"
touch "$LIBRARYHUB_APP/tmp/restart.txt"
# Optional: cloudlinux-selector restart --json --interpreter nodejs \
#   --app-root "$LIBRARYHUB_DOMAIN"
```

Check content, not only status codes:

```bash
curl -sS -o /dev/null -w 'libraryhub %{http_code}\n' "https://$LIBRARYHUB_DOMAIN/"
curl -sS "https://$LIBRARYHUB_DOMAIN/" | grep -i '<title>'
curl -sS "https://$LIBRARYHUB_DOMAIN/api/libraries" | head -c 300; echo
curl -sSI "https://$DOMAIN/" | head -n 5
grep -RIn 'PassengerAppRoot' "$APP" --include='.htaccess' 2>/dev/null \
  || echo 'no stale Passenger config in freed domain'
```

If the freed domain still serves the old app after this, check DNS, any
managed hosting in front of cPanel, and the Git deployment in step 6.

## 9. End state

After cleanup the freed domain has no Node.js app. It may return 403/404, which
is expected for a retired domain. If LibraryHub should also serve it, create a
second LibraryHub app after the cleanup:

- Application root: `$APP` (the real folder created in step 4)
- Application URL: `$DOMAIN`
- Startup file: `app.cjs`
- `SERVER_URL=https://$DOMAIN`
- A unique `DATA_DIR`, for example `$USER_HOME/$DOMAIN-data`
- `PAYLOAD_SECRET` and any other required environment values
- Copy the repository into `$APP`, install/build, restart.

Never point that app at the old app's source folder.

## 10. Private repository without a token

Create a read-only deploy key, add the public key under GitHub → repository →
Settings → Deploy keys, then clone over SSH:

```bash
mkdir -p "$HOME/.ssh"
chmod 700 "$HOME/.ssh"
KEY="$HOME/.ssh/libraryhub_deploy"
test -f "$KEY" || ssh-keygen -t ed25519 -f "$KEY" -N '' -C libraryhub-deploy
chmod 600 "$KEY"
cat "$KEY.pub"
```

Compare GitHub's host key with the fingerprints GitHub publishes:

```bash
ssh-keyscan github.com | ssh-keygen -lf -
ssh-keyscan github.com >> "$HOME/.ssh/known_hosts"
ssh -T git@github.com || true   # exit 1 is normal; expect a success message
export GIT_SSH_COMMAND="ssh -i $KEY -o IdentitiesOnly=yes"
git clone --branch main git@github.com:Dr-Brook/libraryhub.git "$HOME/libraryhub-src"
```

For an existing checkout:

```bash
git -C "$HOME/libraryhub-src" remote set-url origin git@github.com:Dr-Brook/libraryhub.git
git -C "$HOME/libraryhub-src" fetch origin main
git -C "$HOME/libraryhub-src" checkout main
git -C "$HOME/libraryhub-src" pull --ff-only
```

Never put a token in a clone URL or shell history. If outbound SSH is blocked,
use cPanel Git Version Control with the same deploy key, or an HTTPS credential
helper; do not fall back to a token URL.

## Limitations

cPanel and CloudLinux versions vary. Confirm the old app's `app_root` before
deleting anything, and keep the backups until the LibraryHub site has been
verified. Unregister/Save/socket behavior is documented cPanel behavior, not
something this repository can exercise locally.
