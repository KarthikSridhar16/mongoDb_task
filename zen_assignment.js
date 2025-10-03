use zen

db.createCollection("users")
db.createCollection("codekata")
db.createCollection("attendance")
db.createCollection("topics")
db.createCollection("tasks")
db.createCollection("company_drives")
db.createCollection("mentors")

db.users.insertMany([
  { user_id: 1, name: "Arun",  email: "arun@gmail.com",  batch: "B30" },
  { user_id: 2, name: "Priya", email: "priya@gmail.com", batch: "B30" },
  { user_id: 3, name: "John",  email: "john@gmail.com",  batch: "B31" }
])

db.codekata.insertMany([
  { user_id: 1, problems_solved: 50 },
  { user_id: 2, problems_solved: 70 },
  { user_id: 3, problems_solved: 30 }
])

db.attendance.insertMany([
  { user_id: 1, date: ISODate("2020-10-16T00:00:00Z"), status: "present" },
  { user_id: 2, date: ISODate("2020-10-17T00:00:00Z"), status: "absent"  },
  { user_id: 3, date: ISODate("2020-10-18T00:00:00Z"), status: "absent"  }
])

db.topics.insertMany([
  { topic_id: 1, topic: "JavaScript", date: ISODate("2020-10-10T00:00:00Z") },
  { topic_id: 2, topic: "MongoDB",    date: ISODate("2020-10-20T00:00:00Z") },
  { topic_id: 3, topic: "React",      date: ISODate("2020-11-05T00:00:00Z") }
])

db.tasks.insertMany([
  { task_id: 1, topic_id: 1, user_id: 1, due_date: ISODate("2020-10-12T00:00:00Z"), submitted: true  },
  { task_id: 2, topic_id: 2, user_id: 2, due_date: ISODate("2020-10-22T00:00:00Z"), submitted: false },
  { task_id: 3, topic_id: 3, user_id: 3, due_date: ISODate("2020-11-07T00:00:00Z"), submitted: true  }
])

db.company_drives.insertMany([
  { drive_id: 1, company: "Google",    date: ISODate("2020-10-15T00:00:00Z"), students: [1, 2] },
  { drive_id: 2, company: "Amazon",    date: ISODate("2020-10-25T00:00:00Z"), students: [2, 3] },
  { drive_id: 3, company: "Microsoft", date: ISODate("2020-11-05T00:00:00Z"), students: [1, 3] }
])

db.mentors.insertMany([
  { mentor_id: 1, name: "Karthik", mentee_count: 10 },
  { mentor_id: 2, name: "Suresh",  mentee_count: 25 },
  { mentor_id: 3, name: "Divya",   mentee_count: 18 }
])

const OCT_START = ISODate("2020-10-01T00:00:00Z");
const NOV_START = ISODate("2020-11-01T00:00:00Z");
const OCT_15    = ISODate("2020-10-15T00:00:00Z");

db.topics.find({ date: { $gte: OCT_START, $lt: NOV_START } })
db.tasks.find({  due_date: { $gte: OCT_START, $lt: NOV_START } })

db.company_drives.find({
  date: { $gte: OCT_15, $lt: NOV_START }
})

db.company_drives.aggregate([
  {
    $lookup: {
      from: "users",
      localField: "students",
      foreignField: "user_id",
      as: "appeared_students"
    }
  },
  {
    $project: {
      _id: 0,
      company: 1,
      date: 1,
      students: "$appeared_students.name"
    }
  }
])

db.codekata.aggregate([
  { $lookup: { from: "users", localField: "user_id", foreignField: "user_id", as: "user" } },
  { $unwind: "$user" },
  { $project: { _id: 0, user_id: 1, name: "$user.name", problems_solved: 1 } }
])

db.mentors.find(
  { mentee_count: { $gt: 15 } },
  { _id: 0, mentor_id: 1, name: 1, mentee_count: 1 }
)

db.attendance.aggregate([
  { $match: { status: "absent", date: { $gte: OCT_15, $lt: NOV_START } } },
  { $group: { _id: "$user_id" } },
  {
    $lookup: {
      from: "tasks",
      let: { uid: "$_id" },
      pipeline: [
        {
          $match: {
            $expr: { $eq: ["$user_id", "$$uid"] },
            due_date: { $gte: OCT_15, $lt: NOV_START },
            submitted: false
          }
        }
      ],
      as: "unsubmitted_in_window"
    }
  },
  { $match: { "unsubmitted_in_window.0": { $exists: true } } },
  { $count: "usersAbsentAndUnsubmitted" }
])