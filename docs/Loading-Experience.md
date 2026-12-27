# LocalMarket loading experience — review build 4

Founder requested a full-page loader using the official sparkle-eyed shopping bag: eyes close, glance left, close, glance right, then open centrally. The application now uses that actual single-source approved vector.

## Design and behaviour
- Calm off-white opaque viewport, centre aligned brand mark, wordmark, and truthful status text.
- Smooth 2.8-second eye-only CSS loop. Approved body, handle, colour and smile remain unmodified; no sound or external animation requests.
- Actual bootstrap overlay is visible from the HTML until the app renders. No artificial minimum wait. Full-page blocking is appropriate for startup; normal navigation is not delayed. The catalogue loading fixture is explicitly a simulation and remains visible until Restore catalogue is pressed.
- Inert underlying app and skip link; root aria-busy; keyboard-accessible recovery, polite status. Reduced-motion preference displays the still logo. Startup failure watchdog exposes retry after 8 seconds and stops the animation. JavaScript-disabled users receive the normal instruction rather than an endless spinner.
- Real asynchronous backend loading remains deferred; never imply the demo fixture is live network activity. For later incremental loading use skeletons, local state and retry rather than a full-page overlay; keep checkout/payment reconciliation and timers visible. Avoid fake percentage, spinner-only failure and artificial branding delays.

Review in the app: Preview → Catalogue & service → Loading · animated logo → Apply simulation. Restore catalogue exits. The capture evidence/LocalMarket-Loading-Motion.gif is a 2.8-second recording assembled from actual browser animation frames.

## Verification
- Loader-specific browser tests: 6/6 (four viewports 320/390/768/1440, startup failure, disabled JS). Eye transforms, root inert, status, keyboard restoration, reduced motion, no overflow, no external requests or JS errors. Failed bootstrap tested in a disposable fixture.
- Rule tests 29/29, shell 4/4, official-brand tests 4/4, edge journeys 4/4, full journeys 4/4 with 23 representative checkpoints per width. 51 total tests/suite runs; not a production claim.
- Files: tests/loader.cjs; evidence/loading-release/; evidence/loader-390.png. Previous brand and earlier page screenshots retained unchanged.
