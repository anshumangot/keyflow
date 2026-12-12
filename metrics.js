function metrics(correct, attempts, seconds, correctAttempts = correct) {
  return {
    wpm: seconds > 0 ? Math.round(correct * 12 / seconds) : 0,
    accuracy: attempts ? Math.round(correctAttempts / attempts * 100) : 100
  };
}
if (typeof module !== 'undefined') module.exports = metrics;
