# dnd-dise-simulator-and-setup

## What this project is about:
This application is about a possibility of easy online dice rolling and dnd game setup. The application uses a random number generator to mimic rolling physical dices and allows to make a full game setup. Its created to make a dnd session easier and more enjoyable, even without a full gameset. Its suitable for seasoned players and beginners alike. It supports customization of the dices, in order to be suitable for all kinds of games. This project is for young, creative, social people and adults with all kinds of backgrounds, who want to enjoy the game without additional spendings.

## What this project needs:
- Easy, simple interface. 
- Its made for quick use, and shouldn't take a lot of time to make a dice roll. 
- Should contain all kinds of details and conventions of a specific dnd session. 
- Dice customiation options: from the color to  the way the numbers on the dices look
- The ability to setup the game, see the map/enemies

## Push notifications

Push notifications are available without a Google or D&D account from the
login page's notification link, or from **Settings** when signed in. Anonymous
subscriptions are tied to the browser session. The first feature is an opt-in
control and a test notification. Browsers require HTTPS for push; `localhost`
is allowed for development.

Install dependencies and apply the database migration:

```powershell
# Run these commands from the dndrollsimulator directory.
python -m pip install -r requirements.txt
python manage.py migrate
```

Generate a VAPID key pair locally. The private key is saved outside the
repository in your per-user AppData directory:

```powershell
$env:VAPID_PRIVATE_KEY = "$env:APPDATA\dnd-dise-simulator\vapid_private.pem"
$publicKey = python -c "import base64, os; from cryptography.hazmat.primitives import serialization as s; from pathlib import Path; from py_vapid import Vapid; path=Path(os.environ['APPDATA'])/'dnd-dise-simulator'/'vapid_private.pem'; path.parent.mkdir(parents=True, exist_ok=True); v=Vapid(); v.generate_keys(); v.save_key(str(path)); print(base64.urlsafe_b64encode(v.public_key.public_bytes(s.Encoding.X962, s.PublicFormat.UncompressedPoint)).decode().rstrip('='))"
$env:VAPID_PUBLIC_KEY = $publicKey
$env:VAPID_SUBJECT = "mailto:your-email@example.com"
python manage.py runserver
```

Keep the private key secret and configure these environment variables in the
production hosting environment as well. In the app, sign in, open **Settings**,
enable notifications, and send a test notification.