import { ConfigReader } from '@backstage/config';
import { DEFAULT_PUBLISH_SCHEDULE, publishSchedule } from './plugin';

describe('publishSchedule', () => {
  it('runs every 10 minutes by default', () => {
    expect(publishSchedule(new ConfigReader({}))).toEqual(
      DEFAULT_PUBLISH_SCHEDULE,
    );
    expect(DEFAULT_PUBLISH_SCHEDULE).toEqual({
      frequency: { minutes: 10 },
      timeout: { minutes: 5 },
      initialDelay: { minutes: 3 },
    });
  });

  it('reads cilium.schedule', () => {
    const schedule = publishSchedule(
      new ConfigReader({
        cilium: {
          allowedRepos: ['acme/infra'],
          schedule: { frequency: { minutes: 30 }, timeout: 'PT2M' },
        },
      }),
    );
    expect(schedule.frequency).toEqual({ minutes: 30 });
    expect(schedule.timeout).toEqual({ minutes: 2 });
    expect(schedule.initialDelay).toBeUndefined();
  });

  it('takes a cron frequency', () => {
    const schedule = publishSchedule(
      new ConfigReader({
        cilium: {
          schedule: {
            frequency: { cron: '*/15 * * * *' },
            timeout: { minutes: 5 },
          },
        },
      }),
    );
    expect(schedule.frequency).toEqual({ cron: '*/15 * * * *' });
  });
});
