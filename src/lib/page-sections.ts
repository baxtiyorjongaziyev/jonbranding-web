// Page texts kept in their own locale files. The names are the Studio document
// sections (`web-text-<name>`), so a redesign must not rename them.
export const pageSections = [
  'targetingPage', 'targetingReport', 'posmPage', 'posmShelf',
  'solutionPages', 'solutionLabels', 'relatedSolutions', 'serviceGoals',
  'namingChecklist', 'patentCheck', 'printCheck',
] as const;

export type PageSection = typeof pageSections[number];
