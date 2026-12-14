# Three-mode release transition

Director decision: retire Omega Protocol; public game selection is Guard, Watch and Story only. Remove Breaker from public selection; do not remove shared Story ending art or Guard/Watch experimental references by filename. No save migration or deletion.

Phase 1 removes Omega runtime import and query launch, replaces Omega card with Story, removes Breaker menu in both home layouts, restores existing Story hero art and portrait, and stops special Omega production build and QA-art copy. Existing static assets, legacy modules and old Preview/Production deployments are not deleted in this phase.

QA: npm test, npm run typecheck, npm run build; verify three mode entries, saved records, mobile and desktop, old omegaLab URL resolves to normal home. Audit shared assets, old review routes and CI before physical deletion. Do not merge until required checks pass.

Phase 2 removes the isolated Omega runtime, QA-only Guard/Watch AIRA overlays, Omega tests/scripts/workflows, public review routes and dedicated assets. The Watch omega-reactor SVG is retained: it is used by the retained Watch game. Historical design documents, git history and existing deployments remain untouched. Removed 362 tracked files (11158407 source bytes). Full dependency/build and mobile regression remain required before merge.

Phase 3: physically remove Signal Breaker standalone public runtime, dedicated art/audio (including its ending voice assets), adapter, release scripts and mode-only CI. Redirect remaining home visual reference to verified Story asset. Retain shared Watch/Guard code, field guide chipping breaker images, historical docs and legacy stored intel record; hide retired mode from intel UI and current completion calculations. Deleted 371 tracked files (60554404 source bytes). Existing deployed versions and browser saves are not changed. Verify full build and retained-mode tests before merge.
