import mongoose from 'mongoose';
import { env } from './config/env.js';
import Project from './models/Project.js';
import Task from './models/Task.js';
import { allocateTaskNumber } from './modules/tasks/taskNumber.js';

async function migrateTaskNumbers(): Promise<void> {
  await mongoose.connect(env.mongoUri);
  try {
    let updatedCount = 0;
    const projects = await Project.find().select('_id organization name +taskSequence').sort({ createdAt: 1, _id: 1 });
    for (const project of projects) {
      const tasks = await Task.find({ organization: project.organization, project: project.id })
        .sort({ createdAt: 1, _id: 1 })
        .select('_id title number sequence')
        .lean();
      const highestExistingSequence = tasks.reduce(
        (highest, task) => Number.isSafeInteger(task.sequence) && task.sequence > highest ? task.sequence : highest,
        0,
      );
      let sequenceCounter = Math.max(project.taskSequence || 0, highestExistingSequence);

      for (const task of tasks) {
        let sequence = task.sequence;
        if (!Number.isSafeInteger(sequence) || sequence < 1) {
          sequenceCounter += 1;
          sequence = sequenceCounter;
        }
        sequenceCounter = Math.max(sequenceCounter, sequence);
        const number = await allocateTaskNumber(project.organization, project.name, sequence, task.title, task._id);
        const result = await Task.updateOne(
          {
            _id: task._id,
            organization: project.organization,
            project: project.id,
            $or: [{ number: { $ne: number } }, { sequence: { $ne: sequence } }],
          },
          { $set: { number, sequence } },
          { timestamps: false },
        );
        updatedCount += result.modifiedCount;
      }

      await Project.updateOne(
        {
          _id: project.id,
          organization: project.organization,
          $or: [{ taskSequence: { $lt: sequenceCounter } }, { taskSequence: { $exists: false } }],
        },
        { $set: { taskSequence: sequenceCounter } },
        { timestamps: false },
      );
    }

    console.log(`Updated sequential task numbers for ${updatedCount} tasks.`);
  } finally {
    await mongoose.disconnect();
  }
}

migrateTaskNumbers().catch((error: unknown) => {
  console.error('Failed to migrate task numbers:', error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
