# sportsmem Android app

Meme maker for Android 10 and newer. The editor is in `/maker` and is shared with the website; this folder is the Android wrapper (photo picker, save to gallery, share sheet).

- **Get a test build:** GitHub, Actions, "Android app", open the latest run, download `sportsmem-test`.
- **Add a template:** add an entry to `maker/templates.js`.
- **Before the Play Store:** create a private signing key and a release build. `app/test.keystore` is public and for testing only.
