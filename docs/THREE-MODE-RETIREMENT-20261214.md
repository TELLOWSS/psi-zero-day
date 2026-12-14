# Three-mode release transition

Director decision: retire Omega Protocol; public game selection is Guard, Watch and Story only. Remove Breaker from public selection; do not remove shared Story ending art or Guard/Watch experimental references by filename. No save migration or deletion.

Phase 1 removes Omega runtime import and query launch, replaces Omega card with Story, removes Breaker menu in both home layouts, restores existing Story hero art and portrait, and stops special Omega production build and QA-art copy. Existing static assets, legacy modules and old Preview/Production deployments are not deleted in this phase.

QA: npm test, npm run typecheck, npm run build; verify three mode entries, saved records, mobile and desktop, old omegaLab URL resolves to normal home. Audit shared assets, old review routes and CI before physical deletion. Do not merge until required checks pass.
