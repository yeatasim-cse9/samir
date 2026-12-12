import fs from "node:fs";
import path from "node:path";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import firebase from "firebase/compat/app";
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";

const PROJECT_ID = "demo-samir-edu-rules";
const RULES_PATH = path.resolve(process.cwd(), "firebase/firestore.rules");

let testEnv: RulesTestEnvironment;

function nowTimestamp() {
  return firebase.firestore.Timestamp.now();
}

async function seedBaseFixtures(): Promise<void> {
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    const now = nowTimestamp();

    await db.collection("users").doc("student_1").set({
      uid: "student_1",
      username: "student_one",
      displayName: "Student One",
      email: "student1@example.com",
      authProvider: "password",
      role: "student",
      createdAt: now,
      lastLoginAt: now,
      loginCount: 1,
    });

    await db.collection("users").doc("student_2").set({
      uid: "student_2",
      username: "student_two",
      displayName: "Student Two",
      email: "student2@example.com",
      authProvider: "google",
      role: "student",
      createdAt: now,
      lastLoginAt: now,
      loginCount: 2,
    });

    await db.collection("usernames").doc("student_one").set({
      uid: "student_1",
      createdAt: now,
    });

    await db.collection("courses").doc("course-pub").set({
      title: "Mechanics 101",
      slug: "mechanics-101",
      description: "Published course",
      thumbnailUrl: "",
      order: 1,
      isPublished: true,
      topicCount: 1,
      createdAt: now,
      updatedAt: now,
    });

    await db
      .collection("courses")
      .doc("course-pub")
      .collection("topics")
      .doc("topic-pub")
      .set({
        title: "Projectile Motion",
        slug: "projectile-motion",
        order: 1,
        summary: "Published topic",
        readingTimeMin: 5,
        contentMarkdown: "# Projectile Motion",
        isPublished: true,
        simulation: {
          enabled: false,
          storagePath: "",
          publicUrl: "",
          version: 0,
          updatedAt: null,
        },
        createdAt: now,
        updatedAt: now,
      });

    await db
      .collection("courses")
      .doc("course-pub")
      .collection("topics")
      .doc("topic-draft")
      .set({
        title: "Draft Topic",
        slug: "draft-topic",
        order: 2,
        summary: "Draft",
        readingTimeMin: 4,
        contentMarkdown: "# Draft",
        isPublished: false,
        simulation: {
          enabled: false,
          storagePath: "",
          publicUrl: "",
          version: 0,
          updatedAt: null,
        },
        createdAt: now,
        updatedAt: now,
      });

    await db.collection("courses").doc("course-draft").set({
      title: "Draft Course",
      slug: "draft-course",
      description: "Hidden draft course",
      thumbnailUrl: "",
      order: 2,
      isPublished: false,
      topicCount: 1,
      createdAt: now,
      updatedAt: now,
    });

    await db
      .collection("courses")
      .doc("course-draft")
      .collection("topics")
      .doc("topic-pub-in-draft")
      .set({
        title: "Published Topic Inside Draft Course",
        slug: "published-in-draft",
        order: 1,
        summary: "Should stay hidden while parent course is draft",
        readingTimeMin: 3,
        contentMarkdown: "# Hidden",
        isPublished: true,
        simulation: {
          enabled: false,
          storagePath: "",
          publicUrl: "",
          version: 0,
          updatedAt: null,
        },
        createdAt: now,
        updatedAt: now,
      });

    await db.collection("userProgress").doc("student_1_course-pub").set({
      uid: "student_1",
      courseId: "course-pub",
      completedTopicIds: ["topic-pub"],
      lastTopicId: "topic-pub",
      simulationLaunchCount: 1,
      updatedAt: now,
    });

    await db.collection("userProgress").doc("student_2_course-pub").set({
      uid: "student_2",
      courseId: "course-pub",
      completedTopicIds: [],
      lastTopicId: "",
      simulationLaunchCount: 0,
      updatedAt: now,
    });

    await db.collection("analytics").doc("global").set({
      totalStudents: 2,
      totalSimulationsOpened: 1,
      updatedAt: now,
    });

    await db.collection("contactMessages").doc("msg-1").set({
      name: "Student Visitor",
      email: "visitor@example.com",
      subject: "Topic request",
      message: "Could you add an orbital mechanics simulation?",
      status: "unread",
      uid: null,
      createdAt: now,
    });
  });
}

describe("Cloud Firestore Security Rules", () => {
  beforeAll(async () => {
    const rules = fs.readFileSync(RULES_PATH, "utf8");
    const hostPort = process.env.FIRESTORE_EMULATOR_HOST?.split(":");
    testEnv = await initializeTestEnvironment({
      projectId: PROJECT_ID,
      firestore: {
        rules,
        host: hostPort?.[0] ?? "127.0.0.1",
        port: hostPort?.[1] ? Number(hostPort[1]) : 8080,
      },
    });
  });

  beforeEach(async () => {
    await testEnv.clearFirestore();
    await seedBaseFixtures();
  });

  afterAll(async () => {
    if (testEnv) {
      await testEnv.cleanup();
    }
  });

  it("denies unauthenticated users across all collections", async () => {
    const db = testEnv.unauthenticatedContext().firestore();

    await assertFails(db.collection("courses").doc("course-pub").get());
    await assertFails(
      db
        .collection("courses")
        .doc("course-pub")
        .collection("topics")
        .doc("topic-pub")
        .get(),
    );
    await assertFails(db.collection("users").doc("student_1").get());
    await assertFails(db.collection("userProgress").doc("student_1_course-pub").get());
    await assertFails(db.collection("analytics").doc("global").get());
  });

  it("allows students to read published courses/topics and hides drafts", async () => {
    const db = testEnv.authenticatedContext("student_1").firestore();

    await assertSucceeds(db.collection("courses").doc("course-pub").get());
    await assertSucceeds(
      db
        .collection("courses")
        .doc("course-pub")
        .collection("topics")
        .doc("topic-pub")
        .get(),
    );

    await assertFails(db.collection("courses").doc("course-draft").get());
    await assertFails(
      db
        .collection("courses")
        .doc("course-pub")
        .collection("topics")
        .doc("topic-draft")
        .get(),
    );
    await assertFails(
      db
        .collection("courses")
        .doc("course-draft")
        .collection("topics")
        .doc("topic-pub-in-draft")
        .get(),
    );
  });

  it("restricts users/{uid} reads and allows only displayName updates for owner", async () => {
    const db = testEnv.authenticatedContext("student_1").firestore();
    const freshStudentDb = testEnv.authenticatedContext("student_3").firestore();

    await assertSucceeds(db.collection("users").doc("student_1").get());
    await assertSucceeds(
      db.collection("users").doc("student_1").update({ displayName: "Samir Updated" }),
    );

    await assertFails(db.collection("users").doc("student_2").get());
    await assertFails(db.collection("users").get());
    await assertFails(
      freshStudentDb.collection("users").doc("student_3").set({
        uid: "student_3",
        username: "hacker",
        displayName: "Hacker",
        email: "h@example.com",
        authProvider: "password",
        role: "admin",
        createdAt: nowTimestamp(),
        lastLoginAt: nowTimestamp(),
        loginCount: 1,
      }),
    );
    await assertFails(
      db.collection("users").doc("student_1").update({ role: "admin" }),
    );
    await assertFails(
      db.collection("users").doc("student_1").update({ loginCount: 999 }),
    );
    await assertFails(
      db.collection("users").doc("student_1").update({ username: "new_handle" }),
    );
    await assertFails(db.collection("users").doc("student_1").delete());
  });

  it("denies students on usernames/* and analytics/global", async () => {
    const db = testEnv.authenticatedContext("student_1").firestore();

    await assertFails(db.collection("usernames").doc("student_one").get());
    await assertFails(
      db.collection("usernames").doc("new_handle").set({
        uid: "student_1",
        createdAt: nowTimestamp(),
      }),
    );
    await assertFails(db.collection("analytics").doc("global").get());
    await assertFails(
      db.collection("analytics").doc("global").update({ totalStudents: 999 }),
    );
  });

  it("isolates userProgress/{uid}_{courseId} to its owner with strict schema keys", async () => {
    const db = testEnv.authenticatedContext("student_1").firestore();
    const now = nowTimestamp();

    await assertSucceeds(
      db.collection("userProgress").doc("student_1_course-pub").get(),
    );
    await assertSucceeds(
      db.collection("userProgress").where("uid", "==", "student_1").get(),
    );
    await assertSucceeds(
      db.collection("userProgress").doc("student_1_course-new").set({
        uid: "student_1",
        courseId: "course-new",
        completedTopicIds: [],
        lastTopicId: "",
        simulationLaunchCount: 0,
        updatedAt: now,
      }),
    );
    await assertSucceeds(
      db.collection("userProgress").doc("student_1_course-pub").update({
        simulationLaunchCount: 2,
        updatedAt: now,
      }),
    );

    await assertFails(
      db.collection("userProgress").doc("student_2_course-pub").get(),
    );
    await assertFails(
      db.collection("userProgress").doc("student_2_course-pub").update({
        simulationLaunchCount: 5,
        updatedAt: now,
      }),
    );
    await assertFails(
      db.collection("userProgress").doc("student_1_course-bad").set({
        uid: "student_1",
        courseId: "course-bad",
        completedTopicIds: [],
        lastTopicId: "",
        simulationLaunchCount: 0,
        updatedAt: now,
        inventedField: true,
      }),
    );
    await assertFails(
      db.collection("userProgress").doc("student_1_course-pub").delete(),
    );
  });

  it("grants admin (custom claim admin: true) CRUD on courses/topics, list users, and read analytics", async () => {
    const db = testEnv
      .authenticatedContext("admin_1", { admin: true })
      .firestore();
    const now = nowTimestamp();

    await assertSucceeds(db.collection("users").get());
    await assertSucceeds(db.collection("analytics").doc("global").get());
    await assertFails(
      db.collection("analytics").doc("global").update({ totalStudents: 10 }),
    );

    await assertSucceeds(
      db.collection("courses").doc("course-admin-new").set({
        title: "Optics",
        slug: "optics",
        description: "Wave and ray optics",
        thumbnailUrl: "",
        order: 3,
        isPublished: false,
        topicCount: 0,
        createdAt: now,
        updatedAt: now,
      }),
    );

    await assertSucceeds(
      db
        .collection("courses")
        .doc("course-admin-new")
        .collection("topics")
        .doc("topic-1")
        .set({
          title: "Snell Law",
          slug: "snell-law",
          order: 1,
          summary: "Refraction basics",
          readingTimeMin: 4,
          contentMarkdown: "# Snell's Law",
          isPublished: false,
          simulation: {
            enabled: false,
            storagePath: "",
            publicUrl: "",
            version: 0,
            updatedAt: null,
          },
          createdAt: now,
          updatedAt: now,
        }),
    );

    await assertSucceeds(
      db.collection("courses").doc("course-admin-new").update({ isPublished: true }),
    );
    await assertSucceeds(
      db
        .collection("courses")
        .doc("course-admin-new")
        .collection("topics")
        .doc("topic-1")
        .delete(),
    );
    await assertSucceeds(
      db.collection("courses").doc("course-admin-new").delete(),
    );
  });

  it("restricts contactMessages to admin read/status-update/delete and denies all client creates", async () => {
    const anonDb = testEnv.unauthenticatedContext().firestore();
    const studentDb = testEnv.authenticatedContext("student_1").firestore();
    const adminDb = testEnv
      .authenticatedContext("admin_1", { admin: true })
      .firestore();
    const now = nowTimestamp();

    const payload = {
      name: "Test Sender",
      email: "sender@example.com",
      subject: "Hello",
      message: "Please create a wave optics simulation.",
      status: "unread",
      uid: null,
      createdAt: now,
    };

    await assertFails(anonDb.collection("contactMessages").doc("msg-1").get());
    await assertFails(anonDb.collection("contactMessages").doc("msg-2").set(payload));
    await assertFails(studentDb.collection("contactMessages").doc("msg-1").get());
    await assertFails(
      studentDb.collection("contactMessages").doc("msg-2").set(payload),
    );
    await assertFails(
      studentDb
        .collection("contactMessages")
        .doc("msg-1")
        .update({ status: "read" }),
    );
    await assertFails(studentDb.collection("contactMessages").doc("msg-1").delete());

    await assertSucceeds(adminDb.collection("contactMessages").doc("msg-1").get());
    await assertFails(adminDb.collection("contactMessages").doc("msg-2").set(payload));
    await assertSucceeds(
      adminDb
        .collection("contactMessages")
        .doc("msg-1")
        .update({ status: "read" }),
    );
    await assertFails(
      adminDb
        .collection("contactMessages")
        .doc("msg-1")
        .update({ subject: "Tampered" }),
    );
    await assertSucceeds(adminDb.collection("contactMessages").doc("msg-1").delete());
  });
});
