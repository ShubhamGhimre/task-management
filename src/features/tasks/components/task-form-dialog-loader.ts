export function loadTaskFormDialog() {
  return import('./task-form-dialog')
}

export function preloadTaskFormDialog() {
  void loadTaskFormDialog().catch(() => undefined)
}