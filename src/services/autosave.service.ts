export interface AutosaveDraft {
  title: string;
  content: string;
}

export interface AutosaveCallbacks {
  save: (draft: AutosaveDraft) => Promise<Date>;
  set_saving: (is_saving: boolean) => void;
  on_saved: (saved_at: Date) => void;
  on_error: (message: string) => void;
}

export interface AutosaveScheduler {
  schedule: (draft: AutosaveDraft) => void;
  flush: () => void;
  cancel: () => void;
  retry: () => void;
}

export function create_autosave_scheduler(
  delay: number,
  callbacks: AutosaveCallbacks,
): AutosaveScheduler {
  let timeout: ReturnType<typeof setTimeout> | null = null;
  let pending: AutosaveDraft | null = null;
  let failed: AutosaveDraft | null = null;
  let saving = false;

  function cancel(): void {
    if (timeout !== null) {
      clearTimeout(timeout);
      timeout = null;
    }

    pending = null;
  }

  function save_now(draft: AutosaveDraft): void {
    saving = true;
    callbacks.set_saving(true);

    callbacks
      .save(draft)
      .then((saved_at) => {
        failed = null;
        callbacks.on_saved(saved_at);
      })
      .catch((cause: unknown) => {
        failed = draft;
        callbacks.on_error(
          cause instanceof Error ? cause.message : 'The article could not be saved.',
        );
      })
      .finally(() => {
        saving = false;
        callbacks.set_saving(false);
      });
  }

  function schedule(draft: AutosaveDraft): void {
    if (timeout !== null) {
      clearTimeout(timeout);
    }

    pending = draft;

    timeout = setTimeout(() => {
      timeout = null;

      const next = pending;
      pending = null;

      if (next) {
        save_now(next);
      }
    }, delay);
  }

  function flush(): void {
    if (timeout === null) {
      return;
    }

    clearTimeout(timeout);
    timeout = null;

    const next = pending;
    pending = null;

    if (next) {
      save_now(next);
    }
  }

  function retry(): void {
    if (saving) {
      return;
    }

    if (pending) {
      flush();
      return;
    }

    if (failed) {
      save_now(failed);
    }
  }

  return { schedule, flush, cancel, retry };
}
