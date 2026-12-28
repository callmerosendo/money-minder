import { computed } from "@angular/core";
import { signalStore, withComputed, withMethods, withProps } from "@ngrx/signals";

import { authControllerGetMeResource } from "@app/api/generated/auth/auth.service";
import { isBrowserPlatform } from "@app/utils/platform";

export const ProfileStore = signalStore(
  { providedIn: "root" },
  withProps(() => ({
    _resource: isBrowserPlatform() ? authControllerGetMeResource() : null,
  })),
  withComputed(({ _resource }) => ({
    profile: computed(() => (_resource?.hasValue() ? _resource.value() : null)),
    error: computed(() => Boolean(_resource?.error())),
  })),
  withMethods(({ _resource }) => ({
    reloadProfile: () => _resource?.reload(),
  })),
);
