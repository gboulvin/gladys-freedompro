// Manifest `actions`: buttons of the Configuration screen. The resolved
// multi-language message is displayed under the button.

import { FreedomproError } from './freedompro.js';
import { fetchAccessories } from './devices/index.js';

const MESSAGES = {
  no_key: {
    en: 'Enter your Freedompro API key first, then save.',
    fr: "Saisissez d'abord votre clé d'API Freedompro, puis enregistrez.",
    de: 'Geben Sie zuerst Ihren Freedompro-API-Schlüssel ein und speichern Sie.',
    es: 'Introduzca primero su clave API de Freedompro y guarde.',
  },
  auth: {
    en: 'Freedompro refused the API key: check it in the Freedompro app.',
    fr: "Freedompro a refusé la clé d'API : vérifiez-la dans l'application Freedompro.",
    de: 'Freedompro hat den API-Schlüssel abgelehnt: Prüfen Sie ihn in der Freedompro-App.',
    es: 'Freedompro rechazó la clave API: compruébela en la aplicación Freedompro.',
  },
  network: {
    en: 'The Freedompro cloud cannot be reached, try again later.',
    fr: 'Le cloud Freedompro est injoignable, réessayez plus tard.',
    de: 'Die Freedompro-Cloud ist nicht erreichbar, versuchen Sie es später erneut.',
    es: 'No se puede acceder a la nube de Freedompro, inténtelo más tarde.',
  },
};

export const ACTIONS = {
  async test_connection(gladys, { config }) {
    try {
      const accessories = await fetchAccessories(gladys, config);
      return {
        en: `Connected: ${accessories.length} accessory(ies) found.`,
        fr: `Connecté : ${accessories.length} accessoire(s) trouvé(s).`,
        de: `Verbunden: ${accessories.length} Zubehör gefunden.`,
        es: `Conectado: ${accessories.length} accesorio(s) encontrado(s).`,
      };
    } catch (err) {
      if (err instanceof FreedomproError) {
        return MESSAGES[err.code] ?? MESSAGES.network;
      }
      throw err;
    }
  },
};
