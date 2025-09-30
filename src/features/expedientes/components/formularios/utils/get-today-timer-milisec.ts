const getTodayTimerMilisec = (milisec: number = 0) => {
  return Date.now() + milisec
}

export const todayTimerMilisec = getTodayTimerMilisec()
export const fourYearsMoreTimerMilisec = getTodayTimerMilisec(126144000000)
