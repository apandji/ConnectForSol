# ConnectForSol

A Game Boy Advance-style web app for matching users based on A/B question answers.

## Setup

1. Open `index.html` in a browser
2. For development, use a local server (GitHub Pages will handle this in production)

## File Structure

```
/
├── index.html          # Main HTML structure
├── css/
│   └── styles.css      # GBA-style styling
├── users.json          # User data (10 predefined users)
├── assets/
│   └── avatars/        # Avatar GIF files
└── README.md
```

## Current Status

✅ Basic HTML structure with all screens
✅ GBA-style CSS with 1:1 screen ratio
✅ D-pad and A/B button visuals
✅ User selection screen layout
✅ Question display template
✅ Playground/results screen layout

## Avatar Images

Place 50x50px animated GIF files in `assets/avatars/` directory. Name them according to your user data in `users.json`. For now, missing images will show a green placeholder square.

## Next Steps

- [ ] Add JavaScript for screen navigation
- [ ] Implement question flow logic
- [ ] Add matching algorithm
- [ ] Connect localStorage for persistence
- [ ] Add actual avatar GIFs
- [ ] Implement D-pad navigation functionality

## Testing the UI

Open `index.html` in a browser to see:
- ✅ Game Boy Advance-style interface
- ✅ 1:1 aspect ratio screen
- ✅ D-pad and A/B button visuals
- ✅ User selection screen
- ✅ Question display template
- ✅ Playground/results screen

All screens are present but not yet functional (no JavaScript logic yet).

