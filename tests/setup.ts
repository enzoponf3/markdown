import 'fake-indexeddb/auto';
import { beforeEach } from 'vitest';
import { set_language } from '../src/services/i18n.service';

// The interface follows the system language in production. Tests run in a
// fixed English interface so assertions do not depend on the host locale.
beforeEach(() => {
  set_language('en');
});
