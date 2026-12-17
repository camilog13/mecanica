// Ajustes que solo corren dentro de la app de App Store y Google Play.
import { App } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';

export function iniciarNativo() {
  document.documentElement.classList.add('nativa');
  StatusBar.setStyle({ style: Style.Dark }).catch(() => undefined);
  // Botón atrás de Android: retrocede en la app y, en la portada, la cierra.
  App.addListener('backButton', ({ canGoBack }) => {
    if (canGoBack && location.pathname !== '/') history.back();
    else App.exitApp();
  });
}
