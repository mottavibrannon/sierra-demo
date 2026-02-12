export function getTimeBasedGreeting(): { greeting: string; emoji: string } {
  const hour = new Date().getHours();
  const userName = 'Michael'; // TODO: Replace with actual user name from auth/session

  if (hour >= 5 && hour < 12) {
    return { greeting: `Good morning, ${userName}!`, emoji: '🌅' };
  } else if (hour >= 12 && hour < 17) {
    return { greeting: `Good afternoon, ${userName}!`, emoji: '☀️' };
  } else if (hour >= 17 && hour < 22) {
    return { greeting: `Good evening, ${userName}!`, emoji: '🌆' };
  } else {
    return { greeting: `Good night, ${userName}!`, emoji: '🌙' };
  }
}
