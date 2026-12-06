---
sessionId: session-261205-212311-z8n2
---

# Requirements

### Goal
Add a standalone backend `Player` class with `name`, `question`, `answers`, `x`, and `y` fields.

### Scope
- Add `models/PlayerQuiz.js` using the project's CommonJS module style and import it from `server.js`.
- Accept `{ name, question, answer }` in `quiz:submit`; validate the name, integer question, and one-character answer.
- Preserve the `quiz:submit` and `host:result` event names and keep the host's existing `answers` array display compatible.
- Add `public/PlayerHost.js` for the host frontend and `models/PlayerHost.js` for the backend, using the fields `name`, `x`, and `y`.
- Construct the backend `PlayerHost` from the submitted player's name with `x: 0` and `y: 0`, and include its serialized fields in `host:result`.
- Load/import the classes in their existing entry points while keeping the Socket.IO event names unchanged.
- For this request, add only a new backend model module; do not modify existing application files or wire the class into `server.js`.

# Technical Design

### Current Implementation
`public/quiz.html` contains the quiz UI and inline browser JavaScript. `server.js` is the CommonJS Express/Socket.IO entry point. Express serves files from `public/`; there is no existing class or model-file convention. The browser currently submits `{ name, answers: [] }`, while its `PlayerQuiz` class defines `name`, `question`, and `answer`.

### Key Decision
Socket.IO serializes instance properties, not class definitions. The server will validate the class-shaped properties and construct its own backend `PlayerQuiz` instance; it will map the single answer to an `answers` array for the unchanged host display.

### Current Request
Create `models/Player.js` as a CommonJS class. Represent the selected `vector<int>` field as `answers`, a JavaScript array; leave all existing modules and entry points unchanged.

### Follow-up Request
Rebase the backend branch onto `main`, resolve frontend conflicts by keeping `main`'s version, and preserve the backend work.

### Proposed Files and Integration
- Add `models/PlayerQuiz.js` to represent the submitted fields (`name`, `question`, and `answer`).
- Update the backend class and handler to use `name`, `question`, and `answer`; document the incoming request shape.
- Keep `host:result` compatible with the host's `answers` array display.
- Preserve `main`'s `public/quiz.html`; update `public/host.html` only to load `PlayerHost.js`, preserving its existing events and result display.
- Add `public/PlayerHost.js` with `name`, `x`, and `y` fields, then load it from `public/host.html`.
- Add `models/PlayerHost.js` with the same fields, then import it from `server.js`; leave host registration messages unchanged.
- Construct `PlayerHost` after validating `PlayerQuiz`; include its `name`, `x`, and `y` in the existing result payload without removing fields used by the host page.

# Testing

### Validation Approach
- Confirm the backend class and `server.js` pass JavaScript syntax validation.
- Confirm class-shaped submissions are validated and converted to a backend instance, and host results retain the `answers` array.
- Confirm both `PlayerHost` files pass syntax validation and expose the requested fields without changing the Socket.IO contract.

# Delivery Steps

### ✓ Step 1: Add the frontend PlayerQuiz file
The quiz page loads a separate browser-side `PlayerQuiz` class from `public/PlayerQuiz.js`.
- Create `public/PlayerQuiz.js` for the frontend class.
- Update `public/quiz.html` to load it before the existing inline script.
- Verify the page loads without breaking its current submit flow.

### ✓ Step 2: Add the backend PlayerQuiz file
The Express server imports a separate backend `PlayerQuiz` class from `models/PlayerQuiz.js`.
- Create `models/PlayerQuiz.js` using the project's CommonJS module style.
- Update `server.js` to import and connect the backend class to the existing submission handling.
- Verify the `quiz:submit` to `host:result` flow still works with the current message contract.

### ✓ Step 3: Add PlayerHost classes
The host frontend and backend each expose a `PlayerHost` class with `name`, `x`, and `y` fields.
- Create `public/PlayerHost.js` and load it from `public/host.html`.
- Create `models/PlayerHost.js` and import it from `server.js`.
- Preserve existing Socket.IO messages and verify syntax and class fields.

### ✓ Step 4: Accept class-shaped PlayerQuiz submissions
The backend receives serialized `name`, `question`, and `answer` properties, validates them, and reconstructs its `PlayerQuiz` instance.
- Update the backend class and `quiz:submit` handler for the selected payload shape.
- Keep host result display compatibility and update the documented request contract.
- Verify valid and invalid payload handling and JavaScript syntax.

### ✓ Step 5: Send PlayerHost with each quiz result
The backend creates a `PlayerHost` using the accepted player's name and zero coordinates, then includes those fields in `host:result`.
- Preserve existing `host:result` fields and the host page's `answers` display.
- Verify valid submissions include the expected PlayerHost fields and invalid submissions are not broadcast.

### ✓ Step 6: Add standalone backend Player model
Add `models/Player.js` with `name`, `question`, `answers`, `x`, and `y`; make no other application-code changes.
- Verify the module passes JavaScript syntax validation and initializes the requested fields.

### ✓ Step 7: Integrate quiz frontend changes from main
- Inspect the current branch, working tree, and available remote branches.
- Rebase the current backend branch onto the latest `origin/main`, keeping `main`'s frontend files when resolving conflicts.
- Preserve backend changes and avoid pushing the rewritten branch.
- Verify the resulting quiz submission flow and review the final diff.