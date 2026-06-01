// ─── Moodle Core Types ──────────────────────────────────────────────────────

export interface MoodleError {
  exception: string;
  errorcode: string;
  message: string;
  debuginfo?: string;
}

export interface MoodleSiteInfo {
  sitename: string;
  username: string;
  firstname: string;
  lastname: string;
  fullname: string;
  lang: string;
  userid: number;
  siteurl: string;
  userpictureurl: string;
  release: string;
  version: string;
  mobilecssurl: string;
}

// ─── Courses ────────────────────────────────────────────────────────────────

export interface MoodleCourse {
  id: number;
  shortname: string;
  fullname: string;
  displayname: string;
  summary: string;
  summaryformat: number;
  startdate: number;
  enddate: number;
  visible: number;
  progress?: number;
  completed?: boolean;
  overviewfiles?: MoodleFile[];
}

// ─── Course Contents ─────────────────────────────────────────────────────────

export interface MoodleCourseSection {
  id: number;
  name: string;
  visible: number;
  summary: string;
  modules: MoodleModule[];
}

export interface MoodleModule {
  id: number;
  name: string;
  instance: number;
  contextid: number;
  description?: string;
  visible: number;
  modname: string;
  modplural: string;
  availability?: string;
  indent: number;
  url?: string;
  contents?: MoodleModuleContent[];
  dates?: MoodleModuleDate[];
  completiondata?: {
    state: number;
    timecompleted: number;
  };
}

export interface MoodleModuleContent {
  type: string;
  filename: string;
  filepath: string;
  filesize: number;
  fileurl?: string;
  timecreated: number;
  timemodified: number;
  sortorder: number;
}

export interface MoodleModuleDate {
  label: string;
  timestamp: number;
}

export interface MoodleFile {
  filename: string;
  fileurl: string;
}

// ─── Assignments ─────────────────────────────────────────────────────────────

export interface MoodleAssignmentCourse {
  id: number;
  fullname: string;
  assignments: MoodleAssignment[];
}

export interface MoodleAssignment {
  id: number;
  cmid: number;
  course: number;
  name: string;
  nosubmissions: number;
  submissiondrafts: number;
  sendnotifications: number;
  duedate: number;
  allowsubmissionsfromdate: number;
  grade: number;
  timemodified: number;
  completionsubmit: number;
  cutoffdate: number;
  gradingduedate: number;
  teamsubmission: number;
  intro: string;
  introformat: number;
  introfiles: MoodleFile[];
}

// ─── Grades ──────────────────────────────────────────────────────────────────

export interface MoodleGradeReport {
  usergrades: MoodleUserGrade[];
}

export interface MoodleUserGrade {
  courseid: number;
  userid: number;
  userfullname: string;
  gradeitems: MoodleGradeItem[];
}

export interface MoodleGradeItem {
  id: number;
  itemname: string | null;
  itemtype: string;
  itemmodule: string | null;
  iteminstance: number | null;
  graderaw: number | null;
  gradeformatted: string;
  grademin: number;
  grademax: number;
  percentageformatted: string | null;
  feedback: string | null;
  feedbackformat: number;
}

// ─── Calendar Events ──────────────────────────────────────────────────────────

export interface MoodleCalendarEvent {
  id: number;
  name: string;
  description: string;
  descriptionformat: number;
  location: string;
  categoryid: number | null;
  groupid: number | null;
  userid: number;
  repeatid: number | null;
  eventcount: number | null;
  component: string | null;
  modulename: string | null;
  instance: number | null;
  eventtype: string;
  timestart: number;
  timeduration: number;
  timesort: number;
  timeusermidnight: number;
  visible: number;
  timemodified: number;
  overdue: boolean;
  course?: {
    id: number;
    fullname: string;
    shortname: string;
  };
  action?: {
    name: string;
    url: string;
    itemcount: number;
    actionable: boolean;
    showitemcount: boolean;
  };
}

// ─── Notifications ────────────────────────────────────────────────────────────

export interface MoodleNotification {
  id: number;
  useridfrom: number;
  useridto: number;
  subject: string;
  shortenedsubject: string;
  text: string;
  fullmessage: string;
  fullmessageformat: number;
  fullmessagehtml: string;
  smallmessage: string;
  contexturl: string;
  contexturlname: string;
  timecreated: number;
  timecreatedpretty: string;
  timeread: number;
  read: boolean;
  deleted: boolean;
  iconurl: string;
  component: string;
  eventtype: string;
  customdata: string;
}

// ─── Forums ───────────────────────────────────────────────────────────────────

export interface MoodleForum {
  id: number;
  course: number;
  type: string;
  name: string;
  intro: string;
  numdiscussions: number;
  usercanpost: boolean;
  hasdiscussions: boolean;
}

export interface MoodleForumDiscussion {
  id: number;
  name: string;
  groupid: number;
  timemodified: number;
  usermodified: number;
  timestart: number;
  timeend: number;
  discussion: number;
  parent: number;
  userid: number;
  created: number;
  modified: number;
  mailed: number;
  subject: string;
  message: string;
  messageformat: number;
  messagetrust: number;
  attachment: string;
  totalscore: number;
  mailnow: number;
  userfullname: string;
  usermodifiedfullname: string;
  userpictureurl: string;
  numreplies: number;
  numunread: number;
  pinned: boolean;
  locked: boolean;
  starred: boolean;
  canreply: boolean;
  canlock: boolean;
  canfavourite: boolean;
}

// ─── Quiz ─────────────────────────────────────────────────────────────────────

export interface MoodleQuiz {
  id: number;
  course: number;
  coursemodule: number;
  name: string;
  intro: string;
  timeopen: number;
  timeclose: number;
  timelimit: number;
  attempts: number;
  grademethod: number;
  decimalpoints: number;
  grade: number;
  sumgrades: number;
  hasfeedback: number;
  section: number;
  visible: number;
  groupingid: number;
}

export interface MoodleQuizAttempt {
  id: number;
  quiz: number;
  userid: number;
  attempt: number;
  uniqueid: number;
  layout: string;
  currentpage: number;
  preview: number;
  state: string;
  timestart: number;
  timefinish: number;
  timemodified: number;
  timecheckstate: number | null;
  sumgrades: number | null;
  gradednotificationsenttime: number | null;
}
