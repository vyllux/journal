class Student {
  constructor(name, daysCount = 4, statuses = null) {
    this.name = name;
    this.statuses = statuses || new Array(daysCount).fill('empty');
  }

  addDay() {
    this.statuses.push('empty');
  }

  toggleStatus(dayIndex) {
    const order = ['empty', 'present', 'absent', 'late', 'excused'];
    const currentIndex = order.indexOf(this.statuses[dayIndex]);
    const nextIndex = (currentIndex + 1) % order.length;
    this.statuses[dayIndex] = order[nextIndex];
  }

  getAttendancePercent() {
    let markedDays = 0;
    let score = 0;

    for (const status of this.statuses) {
      if (status === 'present' || status === 'late') {
        markedDays++;
        score += 1;
      } else if (status === 'absent') {
        markedDays++;
      }
    }

    if (markedDays === 0) return '0%';
    return `${Math.round((score / markedDays) * 100)}%`;
  }
}