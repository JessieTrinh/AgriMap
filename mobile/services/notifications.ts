// Notification service placeholder
// Note: Push notifications require a development build, not Expo Go
// To implement: Use EAS Build and configure push notifications

export const notificationService = {
  async scheduleLocalNotification(title: string, body: string) {
    // TODO: Implement with development build
    console.log('Notification scheduled:', title, body);
  },

  async scheduleFrostAlert(fieldName: string, date: Date) {
    console.log('Frost alert scheduled for', fieldName);
  },

  async schedulePestAlert(fieldName: string, pest: string) {
    console.log('Pest alert scheduled:', pest, 'in', fieldName);
  },

  async scheduleDiseaseAlert(fieldName: string, disease: string) {
    console.log('Disease alert scheduled:', disease, 'in', fieldName);
  },

  async scheduleWeatherAlert(title: string, message: string) {
    console.log('Weather alert scheduled:', title);
  }
};
