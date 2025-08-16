// Configuración de la aplicación
export const AppConfig = {
  // Configuración de publicidad
  ads: {
    enabled: true, // Cambiar a false para desactivar publicidad
    bannerText: "¿Quiéres apoyar la información libre? Entra a nuestro grupo de Telegram:",
    bannerUrl: "https://t.me/+199TdoNNCj1hYTEx", // URL a la que redirige el banner
    showFrequency: 1, // Mostrar en todas las pantallas (1 = siempre, 2 = cada 2 pantallas, etc.)
  },
  
  // Otras configuraciones de la app
  app: {
    version: "1.0.0",
    environment: "production", // "development" | "production"
  }
};
