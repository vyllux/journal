const SUBJECTS = {
  math: 'Математика',
  prog: 'Программирование',
  db: 'Базы данных',
  english: 'Иностранный язык',
  pe: 'Физическая культура',
  web: 'Веб-разработка'
}

class AttendanceJournal {
  constructor() {
    const url = new URL(window.location.href)
    this.subject = url.searchParams.get('subject') || 'math'
    this.storageKey = 'journal_' + this.subject

    this.dates = []
    this.students = []

    this.thead = document.getElementById('journalHead')
    this.tbody = document.getElementById('journalBody')
    this.studentInput = document.getElementById('studentNameInput')
    this.addStudentBtn = document.getElementById('addStudentBtn')
    this.dateInput = document.getElementById('dateInput')
    this.addDateBtn = document.getElementById('addDateBtn')
    this.titleEl = document.getElementById('subjectTitle')

    this.setTitle()
    this.setupButtons()
    this.loadData()
    this.drawTable()
  }

  setTitle() {
    const subjectName = SUBJECTS[this.subject]
    if (subjectName) {
      this.titleEl.textContent = subjectName
      document.title = subjectName
    } else {
      this.titleEl.textContent = 'Журнал посещаемости'
    }
  }

  setupButtons() {
    this.addStudentBtn.onclick = () => {
      this.addStudent()
    }

    this.addDateBtn.onclick = () => {
      this.addDate()
    }

    this.studentInput.onkeypress = (e) => {
      if (e.key === 'Enter') {
        this.addStudent()
      }
    }

    this.dateInput.onkeypress = (e) => {
      if (e.key === 'Enter') {
        this.addDate()
      }
    }
  }

  loadData() {
    const saved = localStorage.getItem(this.storageKey)

    if (saved) {
      const data = JSON.parse(saved)
      if (data.dates) {
        this.dates = data.dates
      }
      if (data.students) {
        this.students = []
        for (let i = 0; i < data.students.length; i++) {
          const item = data.students[i]
          if (item.name !== 'Смирнова Анна Сергеевна' && item.name !== 'Козлов Дмитрий Иванович') {
            const student = new Student(item.name, this.dates.length, item.statuses)
            this.students.push(student)
          }
        }
      }
    }
  }

  saveData() {
    const data = {
      dates: this.dates,
      students: this.students
    }
    localStorage.setItem(this.storageKey, JSON.stringify(data))
  }

  addStudent() {
    const name = this.studentInput.value.trim()
    if (name === '') {
      return
    }

    const newStudent = new Student(name, this.dates.length)
    this.students.push(newStudent)
    this.studentInput.value = ''
    this.saveData()
    this.drawTable()
  }

  addDate() {
    const newDate = this.dateInput.value.trim()
    if (newDate === '') {
      return
    }

    this.dates.push(newDate)
    for (let i = 0; i < this.students.length; i++) {
      this.students[i].addDay()
    }
    this.dateInput.value = ''
    this.saveData()
    this.drawTable()
  }

  updateStats() {
    let present = 0
    let absent = 0
    let late = 0
    let excused = 0

    for (let i = 0; i < this.students.length; i++) {
      const student = this.students[i]
      for (let j = 0; j < student.statuses.length; j++) {
        const status = student.statuses[j]
        if (status === 'present') {
          present = present + 1
        } else if (status === 'absent') {
          absent = absent + 1
        } else if (status === 'late') {
          late = late + 1
        } else if (status === 'excused') {
          excused = excused + 1
        }
      }
    }

    const total = present + absent + late
    let percent = 0
    if (total > 0) {
      percent = Math.round(((present + late) / total) * 100)
    }

    document.getElementById('statTotalPercent').textContent = percent + '%'
    document.getElementById('statPresentCount').textContent = present
    document.getElementById('statAbsentCount').textContent = absent
    document.getElementById('statLateCount').textContent = late
    document.getElementById('statExcusedCount').textContent = excused
  }

  drawTable() {
    let headHtml = '<tr><th class="col-num">№</th><th class="col-name">ФИО ученика</th>'
    for (let i = 0; i < this.dates.length; i++) {
      headHtml += '<th>' + this.dates[i] + '</th>'
    }
    headHtml += '<th class="col-stat">Посещаемость</th></tr>'
    this.thead.innerHTML = headHtml

    this.tbody.innerHTML = ''

    for (let i = 0; i < this.students.length; i++) {
      const student = this.students[i]
      const tr = document.createElement('tr')

      const tdNum = document.createElement('td')
      tdNum.className = 'col-num'
      tdNum.textContent = i + 1
      tr.appendChild(tdNum)

      const tdName = document.createElement('td')
      tdName.className = 'col-name'
      tdName.textContent = student.name
      tr.appendChild(tdName)

      for (let j = 0; j < student.statuses.length; j++) {
        const td = document.createElement('td')
        const btn = document.createElement('button')
        const status = student.statuses[j]

        btn.className = 'status-btn ' + status

        if (status === 'present') {
          btn.textContent = 'Б'
          btn.title = 'Присутствовал'
        } else if (status === 'absent') {
          btn.textContent = 'Н'
          btn.title = 'Отсутствовал'
        } else if (status === 'late') {
          btn.textContent = 'О'
          btn.title = 'Опоздал'
        } else if (status === 'excused') {
          btn.textContent = 'У'
          btn.title = 'Уважительная'
        } else {
          btn.textContent = '—'
          btn.title = 'Не отмечено'
        }

        btn.onclick = () => {
          student.toggleStatus(j)
          this.saveData()
          this.drawTable()
        }

        td.appendChild(btn)
        tr.appendChild(td)
      }

      const tdStat = document.createElement('td')
      tdStat.className = 'col-stat'
      tdStat.textContent = student.getAttendancePercent()
      tr.appendChild(tdStat)

      this.tbody.appendChild(tr)
    }

    this.updateStats()
  }
}

new AttendanceJournal()