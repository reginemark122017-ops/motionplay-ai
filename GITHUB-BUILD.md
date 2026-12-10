# Build MotionPlay AI v1.2 without Android Studio

1. Extract this archive. Create an empty repository at https://github.com/new (public for standard free hosted runner usage, or private subject to your plan's included minutes).
2. Upload all extracted files at the repository root, including the hidden `.github` directory. If using browser upload, verify `.github/workflows/build-apk.yml` exists afterward. Alternatively use Git commands below.
3. Open Actions > Build MotionPlay APK > Run workflow > Run workflow. Enable Actions if prompted. Wait for the job to finish.
4. Open the successful run and download MotionPlay-AI-v1.2-APK under Artifacts. Extract the downloaded ZIP to obtain MotionPlay-AI-v1.2.apk and SHA256SUMS.txt.
5. Transfer the APK to your phone, allow installation from the relevant source, install, and grant camera access. Start Camera, Calibrate with arms extended, then Play. Use Android screen mirroring to a compatible TV. Test in airplane mode separately to confirm offline operation.

## Git alternative (Windows PowerShell or WSL)
Run from the extracted project root, replacing YOURNAME with your GitHub username:

```
git init
git add .
git commit -m "MotionPlay AI v1.2"
git branch -M main
git remote add origin https://github.com/YOURNAME/motionplay-ai.git
git push -u origin main
```

## Notes
- Debug signing is automatic with Gradle. The hosted runner may generate a different debug key each build; uninstall the old app before installing a differently signed build (local data may be lost). Not a Play Store release.
- Build requires internet for npm, Gradle and MediaPipe assets; runtime assets are packaged locally. No paid AI API.
- Workflow verifies APK signature and presence of model and WASM files. It does not test camera or TV behavior on a physical device.
- If a build fails, open the failed step in Actions and copy its error log. No APK is uploaded on failure.
- Artifacts expire after 14 days. Download promptly.
- Source and workflow have not been compiled in the authoring environment.
