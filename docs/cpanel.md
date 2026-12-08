# cPanel / Passenger: dmvlibraryinfo.itsbrook.com

LibraryHub has one public address:

```
https://dmvlibraryinfo.itsbrook.com
```

This is the runbook for serving that address from cPanel's **Setup Node.js App**
(CloudLinux Node.js Selector behind Phusion Passenger). It also detaches a
registration that a different application left on the same folder; it never
edits or deletes another application's source.

Run every command as the cPanel account user (`itsbrookcom`), never as `root`.
cPanel's documentation is explicit about this, and several steps below change
ownership inside the home folder.

## Which folder is which

| Folder | Role |
| --- | --- |
| `$USER_HOME/repositories/libraryhub` | cPanel **Git Version Control** checkout. Source and `.git` only; Apache does not serve it. |
| `$APP` (`$USER_HOME/dmvlibraryinfo.itsbrook.com`) | The domain's document root **and** the Node.js application root. Passenger starts the app from here. |
| `$USER_HOME/libraryhub-data` | SQLite database and uploads, outside both, so a deploy cannot replace them. |

A folder under `repositories/` is never the running site. cPanel copies the
checkout into the application root (section 8) and Passenger serves `$APP`.

## Set the paths first

`APP` is the folder cPanel actually serves the domain from, so read it from
cPanel instead of assuming it. Every later step targets this path.

```bash
ACCOUNT=itsbrookcom
USER_HOME=/home/itsbrookcom
DOMAIN=dmvlibraryinfo.itsbrook.com
UAPI=/usr/local/cpanel/bin/uapi

APP=$("$UAPI" --output=json DomainLookup getdocroot domain="$DOMAIN" 2>/dev/null \
  | python3 -c 'import json,sys
d = json.load(sys.stdin).get("data")
print(d if isinstance(d, str) else (d or {}).get("docroot", ""))' 2>/dev/null)
[ -n "$APP" ] || APP=$("$UAPI" --output=json DomainInfo single_domain_data \
  domain="$DOMAIN" 2>/dev/null \
  | python3 -c 'import json,sys
print(json.load(sys.stdin).get("data", {}).get("documentroot", ""))' 2>/dev/null)

# A hand-copied Document Root often ends in "/" or "/.", and test -L "$APP/"
# cannot see a symlink. Normalize once so the guards, APP_REL and sections 5-8
# all use one path.
while :; do
  case "$APP" in
    */) APP=${APP%/} ;;
    */.) APP=${APP%/.} ;;
    *) break ;;
  esac
done
USER_HOME=${USER_HOME%/}

if [ -z "$APP" ]; then
  echo "Could not read the document root from cPanel." >&2
  echo "Open cPanel -> Domains, copy the Document Root for $DOMAIN, then run:" >&2
  echo "  APP=$USER_HOME/<document-root>" >&2
  exit 1
fi

case "$APP" in
  "$USER_HOME"|"$USER_HOME/public_html")
    echo "STOP: $DOMAIN resolves to the account home or its main site ($APP)." >&2
    echo "Handing that folder to LibraryHub would replace what is already there." >&2
    echo "Give the domain its own document root first, or accept the replacement" >&2
    echo "deliberately." >&2
    exit 1
    ;;
esac

APP_REL=${APP#"$USER_HOME"/}
printf 'APP=%s\nAPP_REL=%s\n' "$APP" "$APP_REL"
test -d "$APP" || echo "NOTE: $APP does not exist yet"

# One command name for the selector, whichever form this host exposes.
selector() {
  local verb=$1
  shift
  if command -v cloudlinux-selector >/dev/null 2>&1; then
    cloudlinux-selector "$verb" --json "$@"
  elif [ -x /usr/sbin/cloudlinux-selector ]; then
    /usr/sbin/cloudlinux-selector "$verb" --json "$@"
  else
    /bin/cagefs_enter.proxied /usr/sbin/cloudlinux-selector --json "$verb" "$@"
  fi
}
```

`APP_REL` is the home-relative form that cPanel's **Application root** field
expects. If the lookup fails, the value is also shown in cPanel → **Domains** →
the domain's **Document Root**; set `APP` and `APP_REL` from it by hand, and
keep the block's normalization: it strips a trailing `/` or `/.` before any
guard runs, because `test -L "$APP/"` cannot detect a symlink.

## 1. `No such application (or application not configured) "dmvlibraryinfo.itsbrook.com"`

That sentence is printed by **CloudLinux's Node.js Selector**, not by LibraryHub
and not by Next.js. The value in quotes is the **application root** that cPanel
asked the selector to open. It means the selector has no usable application
registered under that root, so there is nothing to start. The domain's
`.htaccess` or Apache configuration may still look configured, which is why the
message can appear on a site that used to work.

Two causes account for most cases: the domain folder is a symlink into another
application (1.2), or no application is registered for this root any more
(1.1). Check those first; the rest are less common. Stop at the first cause
that applies.

Fast path for the reported error:

- `$APP` is a symlink -> sections 5, 6, 8, 9.
- Nothing is registered for `$APP_REL` -> sections 8, 9.
- Registered but `stopped` -> start it (command below).
- Registered and started -> re-save it (section 9) or clean the stale block (6).

### 1.1 No application is registered under that root

```bash
selector get --interpreter nodejs | python3 -m json.tool
```

`selector` is the helper defined in "Set the paths first"; it picks the working
command for this host.

Find `dmvlibraryinfo.itsbrook.com` among the entries and note each entry's
`app_root`, `domain`, `app_uri`, `version` and `status`. A quick check:

```bash
selector get --interpreter nodejs | grep -F "\"$DOMAIN\""
```

- **No match at all:** copy the files in (section 8) and create the application
  (section 9). If the folder is a leftover from another app, do sections 4-6
  first.
- **A match whose `domain` is this domain but whose `app_root` is a path you
  did not expect**, for example a `repositories/...` folder: that app answers on
  this address, so LibraryHub cannot be registered on top of it. Detach it
  (section 4), then create LibraryHub's application.
- **A match that is `stopped`:** start it and re-check.

```bash
selector start --interpreter nodejs --app-root "$APP_REL"
```

### 1.2 The application root is a symlink, or is missing

The selector stores a real application folder. A domain folder that is a
symlink into another application's source cannot be registered reliably, and a
registration made earlier disappears from the selector when its target moves.
Both produce this message.

```bash
ls -ld "$APP"
readlink -f "$APP"
namei -l "$APP"
test -L "$APP" && echo "SYMLINK: $APP -> $(readlink -f "$APP")"
test -d "$APP" || echo "MISSING: $APP is not a directory"
```

A symlink must be detached and replaced with a real directory (sections 4-5).
Never remove files through it.

### 1.3 The selector's cache belongs to another user

CloudLinux keeps `~/.cl.selector/htaccess_cache` per account. If it is not owned
by the account, the selector cannot read its own application list and reports
"No such application".

```bash
ls -la "$USER_HOME/.cl.selector" 2>/dev/null
stat -c '%U:%G %a %n' "$USER_HOME/.cl.selector" \
  "$USER_HOME/.cl.selector/htaccess_cache" 2>/dev/null
```

Both must belong to `$ACCOUNT`. When they do not:

```bash
chown "$ACCOUNT:$ACCOUNT" "$USER_HOME/.cl.selector"
chown "$ACCOUNT:$ACCOUNT" "$USER_HOME/.cl.selector/htaccess_cache"
chmod u+rwx "$USER_HOME/.cl.selector"
chmod u+rw  "$USER_HOME/.cl.selector/htaccess_cache"
```

A non-root account cannot change ownership of a file owned by someone else. If
`chown` answers `Operation not permitted`, send that exact path to the hosting
provider's support; do not delete the directory.

### 1.4 The document root is not traversable

The web server runs as another user and must be able to enter the folder.

```bash
stat -c '%U:%G %a %n' "$APP"
test -e /var/cpanel/fileprotect && echo 'FileProtect detected' || echo 'FileProtect not detected'
```

The app root itself should be `$ACCOUNT:$ACCOUNT` and `755`. Only with cPanel's
FileProtect enabled does `public_html` use `750` with group `nobody`:

```bash
if [ -e /var/cpanel/fileprotect ]; then
  chmod 750 "$USER_HOME/public_html" 2>/dev/null || true
  chgrp nobody "$USER_HOME/public_html" 2>/dev/null || true
else
  chmod 755 "$USER_HOME/public_html" 2>/dev/null || true
fi
[ -d "$APP" ] && chmod 755 "$APP"
```

Change the directory modes only, never `chmod -R`; Passenger must be able to
read the folder and its files, and a recursive change can break the account's
other sites.

### 1.5 A failed creation left a virtual environment behind

If creating the app now answers:

```
Virtual environment already exists (/home/itsbrookcom/nodevenv/dmvlibraryinfo.itsbrook.com/24).
Probably it is used by another application. Please, remove directory if it is no longer needed.
```

then an earlier attempt left `~/nodevenv/<app-root>/<version>`. Confirm the
selector has no application for that root (section 1.1), back it up, and move it
aside:

```bash
ls -ld "$USER_HOME/nodevenv/$APP_REL" 2>/dev/null
BK="$USER_HOME/backups/$(date +%Y%m%d-%H%M%S)"
mkdir -p "$BK" && chmod 700 "$BK"
mv "$USER_HOME/nodevenv/$APP_REL" "$BK/nodevenv-$DOMAIN"
```

Never move that folder while the selector lists a running app for the same root.

### 1.6 The app is registered but the Apache block points somewhere else

Re-save the application once (section 9) and compare what cPanel wrote with what
the selector reports:

```bash
grep -nE 'Passenger(AppRoot|BaseURI|Nodejs|StartupFile|AppType)' "$APP/.htaccess"
selector get --interpreter nodejs | grep -F "$DOMAIN"
```

`PassengerAppRoot` must be `$APP`. If it names a `repositories/...` folder or a
path that no longer exists, the block is stale: remove it (section 6) and Save
the app again so cPanel rewrites it. Do not hand-edit the Passenger block of an
application you are keeping.

### 1.7 The cPanel page itself is what fails

If **Setup Node.js App** shows this message, the UI cannot repair its own
registry, and no page-level fix exists. Do not use **Destroy** as a workaround.
Send the hosting provider:

- the output of the `get` command in section 1.1,
- the `~/.cl.selector` listing from section 1.3,
- the document root and `app_root` you expect (`$APP`, `$APP_REL`).

They can clear a broken selector entry without touching `$APP`. Sections 3-8
(backup, detach, real directory, stale block, Git deployment, copy) can still be
completed while you wait.

## 2. Confirm the folder and its registration

```bash
ls -ld "$APP"        # symlink vs real folder: section 1.2
selector get --interpreter nodejs | grep -F "\"$DOMAIN\""
```

For an addon domain or subdomain, keep the Node.js **Application root** equal to
that document root. cPanel documents that when the Node.js path differs from the
addon domain's document root it does not create the HTTPS include, and the app
then fails on `https://` even though it answers on `http://`. Fixing that needs
a root-level include copy, so stay on the matching path instead.

## 3. Back up before changing anything

```bash
umask 077
STAMP=$(date +%Y%m%d-%H%M%S)
BK="$USER_HOME/backups/$STAMP"
mkdir -p "$BK"
chmod 700 "$BK"

# Follow the path once: if $APP is a symlink, this is the folder that holds the
# real files, and archiving the link itself would produce an empty archive.
REAL_APP=$(readlink -f "$APP")

cp -a "$REAL_APP/.htaccess" "$BK/app.htaccess" 2>/dev/null || true
cp -a "$USER_HOME/public_html/.htaccess" "$BK/public_html.htaccess" 2>/dev/null || true

if [ -d "$REAL_APP" ]; then
  tar -czf "$BK/app-files.tgz" -C "$(dirname "$REAL_APP")" \
    --exclude=node_modules --exclude=.next "$(basename "$REAL_APP")" \
    || { echo "ABORT: file backup failed, nothing changed" >&2; exit 1; }
else
  echo "no application files yet at $REAL_APP"
fi

grep -rl --include='.htaccess' 'PassengerAppRoot' "$USER_HOME" 2>/dev/null \
  > "$BK/passenger-htaccess.list"
tar -czf "$BK/passenger-htaccess.tgz" -P -T "$BK/passenger-htaccess.list" \
  2>/dev/null || true
selector get --interpreter nodejs \
  > "$BK/node-apps.json" 2>&1 || true
ls -la "$USER_HOME/.cl.selector" > "$BK/cl-selector.txt" 2>&1 || true
chmod 600 "$BK"/* 2>/dev/null || true
ls -l "$BK"
```

The Passenger archive stores absolute names; restore a copy with `tar -xPzf`.
Keep the `700`/`600` permissions: a backup can contain `.env` secrets. If the
archive is large because the folder belongs to another application, that is the
folder you are about to remove from this domain; the backup is the safety net.

## 4. Detach the other application from this domain

Another app may be registered on this folder. It is not part of LibraryHub, and
its source must stay untouched. Work from the `app_root` the selector reported
in section 1.1.

**If its `app_root` is its own source folder** (for example
`repositories/<other-app>`) and only its **Application URL** is this domain:

1. Create or pick the domain the other app should use instead (cPanel → Domains).
2. Setup Node.js App → that app → Edit.
3. Change only **Application URL**. Keep its Application root and startup file.
4. Save. Its files are never touched.

**If its `app_root` is `$APP_REL`, a symlink to `$APP`, or a path inside it:**

1. Setup Node.js App → that app → **Stop**, then **Unregister**. Unregister
   removes the cPanel/selector registration; **Destroy** and
   `cloudlinux-selector destroy` are not needed and should be avoided.
2. If the app must stay online, create a new Node.js app for it with its real
   source folder as Application root, its own domain as Application URL, and the
   startup file and environment it had before.
3. Only after it is unregistered, continue with section 5.

If the other app's files actually live in `$APP`, move them to
`$USER_HOME/repositories/<other-app>` before LibraryHub is copied in. Do not
register a root that does not contain the files an app needs.

Check that no registration is left pointing at this folder:

```bash
selector get --interpreter nodejs | grep -F "$DOMAIN"
test -d "$USER_HOME/repositories/<other-app>" && echo 'other app files preserved'
```

## 5. Make the application root a real directory

Run this only after the other app is unregistered:

```bash
if [ -L "$APP" ]; then
  rm "$APP"            # removes the symlink only, never its target
fi
mkdir -p "$APP"
chown "$ACCOUNT:$ACCOUNT" "$APP" \
  || { echo "STOP: cannot take ownership of $APP; ask the host to fix it" >&2; exit 1; }
chmod 755 "$APP"
stat -c '%U:%G %a %n' "$APP"
readlink -f "$APP"     # must print $APP, without a repositories/... target
test -L "$APP" && echo 'still a symlink - stop and fix' || echo 'real directory'
```

Never run `rm -rf "$APP"` while `$APP` is a symlink: it deletes the other
application's source through the link.

If `$APP` was a real folder belonging to another site, move that site's files
into `$BK` (or delete them yourself once the backup exists) so LibraryHub does
not sit on top of two applications. Keep a copy of `.htaccess`; it is removed in
section 6.

Before LibraryHub is copied in (section 8), the folder must be clean:

```bash
ls -A "$APP"
```

This should print nothing, or only `.htaccess` and `tmp`. Anything else belongs
to the other site: move it into `$BK` first.

## 6. Remove the stale Passenger block

Only remove a Passenger block that serves this domain at `/`. Keep a block that
serves a subpath (for example `/api`) and leave every non-Passenger rule
(WordPress, rewrites, security headers) in place. One `.htaccess` can hold more
than one CloudLinux block, so each block is matched separately.

Backups go to `$BK`, never into the document root:

```bash
if [ -L "$APP" ]; then
  echo "REFUSING: $APP is still a symlink (run section 5 first)" >&2
  exit 1
fi

STAMP=${STAMP:-$(date +%Y%m%d-%H%M%S)}
BK=${BK:-$USER_HOME/backups/$STAMP}
mkdir -p "$BK" && chmod 700 "$BK"
REAL_APP=$(readlink -f "$APP")

# 1. This domain's document root serves LibraryHub at "/". Drop each CloudLinux
#    block whose PassengerBaseURI is "/" (or missing); keep a "/api" block.
f="$APP/.htaccess"
if [ -f "$f" ] && grep -q 'PassengerAppRoot' "$f"; then
  cp -a "$f" "$BK/htaccess-$(basename "$APP").bak.$STAMP"
  if grep -q 'CLOUDLINUX PASSENGER CONFIGURATION BEGIN' "$f"; then
    awk '
      /CLOUDLINUX PASSENGER CONFIGURATION BEGIN/ { inblk = 1; buf = $0 ORS; root = 0; next }
      inblk {
        buf = buf $0 ORS
        if ($0 ~ /^[[:space:]]*PassengerBaseURI[[:space:]]*"?\/?"?[[:space:]]*$/) root = 1
        if ($0 ~ /CLOUDLINUX PASSENGER CONFIGURATION END/) {
          inblk = 0
          if (!root) printf "%s", buf
          next
        }
        next
      }
      { print }
    ' "$f" > "$f.tmp" && cat "$f.tmp" > "$f" && rm -f "$f.tmp"
  else
    sed -i '/^[[:space:]]*Passenger\(AppRoot\|BaseURI\|Nodejs\|StartupFile\|AppType\)/d' "$f"
  fi
  grep -q '[^[:space:]]' "$f" || rm -f "$f"
  echo "cleaned root app block from $f"
fi

# 2. public_html belongs to the account's main domain. Clear a block there only
#    when it names this folder or a path that no longer exists.
f="$USER_HOME/public_html/.htaccess"
if [ -f "$f" ] && grep -q 'PassengerAppRoot' "$f"; then
  root=$(sed -n 's/^[[:space:]]*PassengerAppRoot[[:space:]]*//p' "$f" \
    | tail -n 1 | tr -d '"')
  if [ "$root" = "$APP" ] || [ "$root" = "$REAL_APP" ] || [ ! -e "$root" ]; then
    cp -a "$f" "$BK/htaccess-public_html.bak.$STAMP"
    if grep -q 'CLOUDLINUX PASSENGER CONFIGURATION BEGIN' "$f"; then
      sed -i '/CLOUDLINUX PASSENGER CONFIGURATION BEGIN/,/CLOUDLINUX PASSENGER CONFIGURATION END/d' "$f"
    else
      sed -i '/^[[:space:]]*Passenger\(AppRoot\|BaseURI\|Nodejs\|StartupFile\|AppType\)/d' "$f"
    fi
    grep -q '[^[:space:]]' "$f" || rm -f "$f"
    echo "cleaned $f"
  else
    echo "SKIP $f: it belongs to $root"
  fi
fi
```

This removes only Passenger blocks, not the rest of the file. If the file still
contains a subpath block that belonged to the other application, inspect it and
remove it by hand once the LibraryHub site is verified.

List any other document root that still carries a Passenger block, and inspect it
before changing it (the list is written in section 3):

```bash
while IFS= read -r f; do
  echo "== $f"
  grep -nE 'PassengerAppRoot|CLOUDLINUX PASSENGER' "$f"
done < "$BK/passenger-htaccess.list"
```

## 7. Stop a Git deployment that writes into this folder

A cPanel **Git Version Control** deployment with `DEPLOYPATH` pointing at the
domain keeps copying the other application in, long after its Node.js app is
gone. Find it and stop or repoint it:

```bash
grep -RIn 'DEPLOYPATH' "$USER_HOME"/repositories/*/.cpanel.yml 2>/dev/null
for f in "$USER_HOME"/repositories/*/.cpanel.yml; do
  [ -f "$f" ] || continue
  grep -qF "$DOMAIN" "$f" || continue
  grep -q '"name"[[:space:]]*:[[:space:]]*"libraryhub"' "$(dirname "$f")/package.json" 2>/dev/null \
    && { echo "SKIP $f: LibraryHub's own deployment (section 8)"; continue; }
  echo "== $f"
  sed -n '1,120p' "$f"
done
```

Back the file up, then delete the copy tasks or repoint them at the other app's
own document root, commit, and run **Deploy HEAD Commit** in cPanel → Git
Version Control:

```bash
STAMP=${STAMP:-$(date +%Y%m%d-%H%M%S)}
BK=${BK:-$USER_HOME/backups/$STAMP}
mkdir -p "$BK" && chmod 700 "$BK"
cd "$USER_HOME/repositories/<other-app>"
cp -a .cpanel.yml "$BK/other-app.cpanel.yml"
sed -i '/DEPLOYPATH/d' .cpanel.yml
sed -n '1,120p' .cpanel.yml     # review: no task may still copy here
git add .cpanel.yml
git commit -m "deploy: stop copying into the LibraryHub domain"
git push
```

If that repository exists only as a deployment clone, remove it from Git Version
Control instead.

## 8. Deploy the Git checkout from `repositories/` into the application root

cPanel's **Git Version Control** clones a repository into
`$USER_HOME/repositories/<repository>`. That folder is a checkout, not a
document root: Apache does not serve it, and it must not be the Node.js
application root. Keep the checkout there and deploy from it into `$APP`.

The app root has to be the domain's document root. cPanel's Node.js
troubleshooting note says the SSL include file is not created when the
application path differs from an addon domain's document root, so an app
registered on `repositories/libraryhub` while the domain points at `$APP` can
answer on `http://` and fail on `https://`. If the selector still lists a
`repositories/...` folder for this domain, detach it (section 4) and register
`$APP` (section 9) instead.

Find the checkout and confirm it is LibraryHub:

```bash
SRC="$USER_HOME/repositories/libraryhub"
ls -ld "$USER_HOME"/repositories/*/ 2>/dev/null
git -C "$SRC" remote -v
git -C "$SRC" log --oneline -1
test -f "$SRC/app.cjs" && echo 'LibraryHub checkout'
```

If the checkout has another name, or was uploaded instead of cloned, use that
folder: `SRC="$USER_HOME/repositories/<name>"` (section 12 clones one as
`$USER_HOME/libraryhub-src`).

Copy once so the application can be created with its startup file already in
place (section 9). The app root is a real directory at this point; section 5
created it.

```bash
test ! -L "$APP" || { echo "STOP: $APP is a symlink (section 5)"; exit 1; }
rsync -a --exclude=.git --exclude=.cpanel.yml --exclude=.htaccess \
  --exclude=node_modules --exclude=.next --exclude=".env*" \
  --exclude=libraryhub.db --exclude=media --exclude=libraryhub-source.zip \
  "$SRC"/ "$APP"/
test -f "$APP/app.cjs" && echo 'startup file present'
```

For every later deploy, let cPanel run the same copy from the repository's
checked-in `.cpanel.yml`. Its target is fixed at `$HOME/dmvlibraryinfo.itsbrook.com`.

In cPanel → **Git Version Control** → the LibraryHub repository:

1. **Update from Remote** so the checkout has the current `main`, including a
   `.cpanel.yml` added after the clone was created.
2. Confirm the deploy target is the same folder as `$APP`:

   ```bash
   if [ ! -f "$SRC/.cpanel.yml" ]; then
     echo "No .cpanel.yml in the checkout yet: run Update from Remote first."
   else
     APP_REL=${APP#"$USER_HOME"/}
     grep -qF "HOME is not set}/$APP_REL" "$SRC/.cpanel.yml" \
       && echo "deploy default matches $APP_REL" \
       || echo "EDIT .cpanel.yml: set the DEPLOYPATH to $APP_REL, commit, push, then Update from Remote"
   fi
   ```

   **Deploy HEAD Commit** cannot set a `DEPLOYPATH` value, so when this prints
   `EDIT`, change the path in `.cpanel.yml`, commit and push, then run **Update
   from Remote** again before deploying.
3. **Deploy HEAD Commit**. If that button is disabled, the folder is not a
   cPanel-managed repository — a plain `git clone` into `repositories/` is
   exactly that case. Create the repository under Git Version Control, or keep
   using the `rsync` command above.

The task stops on a symlinked app root (section 5), a missing folder, and a
folder without `app.cjs`; it never writes through a link into another
application's files.

The deployment only copies files. When `package.json` or `package-lock.json`
changed, run NPM Install, then the `build` script, then restart (sections
10-11); a copy-only deploy leaves the previous `.next` build in place.

There is deliberately no `--delete` in either copy: files removed from the
repository are not removed from the app root. Remove those by hand on redeploy.
If you copied as root, hand the files back to the account:

```bash
chown -R "$ACCOUNT:$ACCOUNT" "$APP"
```

Do not copy `.htaccess`; cPanel writes it, and section 6 already removed the
stale block. Never copy `node_modules` either: cPanel keeps it as a symlink into
the application's virtual environment.

## 9. Create (or re-save) the LibraryHub application

Setup Node.js App → **Create Application** (or the existing entry → **Edit**):

| Field | Value |
| --- | --- |
| Node.js version | 24.x, or 22.x at 22.23.5 or later |
| Application mode | Development (first, so devDependencies install) |
| Application root | the `APP_REL` value printed by the first block (for this domain, normally `dmvlibraryinfo.itsbrook.com`) |
| Application URL | `dmvlibraryinfo.itsbrook.com`, path left empty |
| Application startup file | `app.cjs` |
| Passenger log file | optional; point it at `stderr.log` inside the app root |

Create/Save. This is the step that makes the "No such application" message go
away: it registers the root in the selector **and** writes the Passenger block.

Verify both sides agree:

```bash
grep -nE 'Passenger(AppRoot|BaseURI|Nodejs|StartupFile|AppType)' "$APP/.htaccess"
selector get --interpreter nodejs | grep -F "$DOMAIN"
```

Expected: `PassengerAppRoot` set to the absolute `APP` printed by the first
block, and `PassengerStartupFile app.cjs`. If Save
leaves a duplicate block, back the file up, remove only the old block (section
6), and Save again.

Add the environment variables in that same screen:

| Variable | Value |
| --- | --- |
| `PAYLOAD_SECRET` | long random value (`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`) |
| `SERVER_URL` | `https://dmvlibraryinfo.itsbrook.com` |
| `DATA_DIR` | `/home/itsbrookcom/libraryhub-data` |

`DATA_DIR` must be absolute and outside the app root so a redeploy cannot replace
the database and uploads. Use a different folder only if another application on
the account already uses `/home/itsbrookcom/libraryhub-data`.

## 10. Install and build

In Setup Node.js App, with **Application mode: Development**:

1. **Run NPM Install**. It installs devDependencies, which the build needs.
2. Switch **Application mode** to **Production**.
3. Run the `build` script (Run JS script → `build`, or `npm run build` in the
   app's virtual environment). `next build` refuses to run while
   `NODE_ENV=development`.
4. Restart (section 11).

Never run `npm ci` in the app root: cPanel keeps `node_modules` as a symlink
into the application's virtualenv, and `npm ci` deletes it. If the account runs
out of memory during `next build`, build on your own computer
(`npm ci && npm run build`), upload `.next` into the app root, keep Application
mode Production, run NPM Install for production dependencies, and restart.

## 11. Restart and verify

```bash
mkdir -p "$APP/tmp"
touch "$APP/tmp/restart.txt"
# Optional, same effect:
# selector restart --interpreter nodejs --app-root "$APP_REL"
```

Check content, not only status codes:

```bash
curl -sS -o /dev/null -w 'root %{http_code}\n' "https://$DOMAIN/"
curl -sS "https://$DOMAIN/" | grep -i '<title>'
curl -sS "https://$DOMAIN/api/libraries" | head -c 300; echo
```

The first request applies database migrations; then open
`https://dmvlibraryinfo.itsbrook.com/admin` and create the first user. Startup
failures print with a `[libraryhub]` prefix to the app log (`stderr.log` in the
app root when logging is configured) and to cPanel → **Metrics** → **Errors**.
A `503` now means the app is registered but did not start; the log names the
reason. "No such application" should be gone.

## 12. Private repository without a token

Use a read-only SSH deploy key. Never put a token in a clone URL, a file or a
shell command.

```bash
mkdir -p "$HOME/.ssh"
chmod 700 "$HOME/.ssh"
KEY="$HOME/.ssh/libraryhub_deploy"
test -f "$KEY" || ssh-keygen -t ed25519 -f "$KEY" -N '' -C libraryhub-deploy
chmod 600 "$KEY"
cat "$KEY.pub"          # add this as a read-only Deploy Key on GitHub first
```

Compare GitHub's host key with the fingerprints GitHub publishes, then test the
deploy key itself (not the account's default key):

```bash
ssh-keyscan github.com | ssh-keygen -lf -
ssh-keyscan github.com >> "$HOME/.ssh/known_hosts"
ssh -i "$KEY" -o IdentitiesOnly=yes -T git@github.com || true
# exit 1 is normal; expect "Hi Dr-Brook/libraryhub! You've successfully authenticated"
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

Deploy keys are repository-scoped and read-only unless you tick "Allow write
access". If outbound SSH is blocked, use cPanel Git Version Control with the same
key, or an HTTPS credential helper; do not fall back to a token URL.

## Limitations

cPanel, CloudLinux and theme versions differ, so labels and JSON shapes vary.
Confirm the domain's document root and the selector's `app_root` before removing
anything, and keep the backups until the site has been verified. This repository
cannot exercise cPanel, Unregister, Save or Passenger behaviour; the commands
above are documented cPanel/CloudLinux behaviour, not something a local build
can prove.
