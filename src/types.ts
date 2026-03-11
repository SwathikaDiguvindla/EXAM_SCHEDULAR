export interface Subject {
  id?: number;
  name: string;
  code: string;
  duration: number;
  students: number;
}

export interface Classroom {
  id?: number;
  name: string;
  capacity: number;
}

export interface Config {
  exam_days: number;
  slots_per_day: number;
  slot_duration: number;
  start_time: string;
}

export interface ScheduledExam {
  day: number;
  slot: number;
  roomName: string;
  roomId: number;
  subjectName: string;
  subjectCode: string;
  students: number;
}

export interface Timetable {
  id: number;
  created_at: string;
  data: {
    schedule: ScheduledExam[];
    conflicts: Subject[];
  };
}

export interface Stats {
  subjects: number;
  classrooms: number;
  timetables: number;
}
