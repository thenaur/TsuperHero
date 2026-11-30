// Composition Root (Outermost Ring): Bootstraps html/login.html.
// Wires concrete Infrastructure adapters into Application services and Presentation UI.
import { createAuthService } from '../application/auth-service.js?v=3';
import { createFirebaseProfileRepo } from '../infrastructure/firebase-profile-repo.js?v=1';
import { createFirebaseAuthGateway } from '../infrastructure/firebase-auth-gateway.js?v=2';
import { createLocalSettingsStore } from '../infrastructure/settings-store.js?v=1';
import { createWebAudioAdapter } from '../infrastructure/web-audio.js?v=4';
import { SFX_TRACKS } from '../presentation/assets.js?v=4';
import { startMenuController } from '../presentation/menu-controller.js?v=11';

const profileRepo = createFirebaseProfileRepo();
const authGateway = createFirebaseAuthGateway();
const authService = createAuthService({ authGateway, profileRepo });
const settingsStore = createLocalSettingsStore();
const audio = createWebAudioAdapter(SFX_TRACKS);

startMenuController({ authService, settingsStore, audio });
