import type { SchedulerServiceTaskScheduleDefinitionConfig } from '@backstage/backend-plugin-api';

export interface Config {
  /** The Cilium plugin. */
  cilium?: {
    /**
     * The GitHub repositories (owner/name) Backstage may write a policy file
     * to. A Cilium policy entity's spec.publish names where its file goes; a
     * repository missing here isn't written to. Unset: none.
     */
    allowedRepos?: string[];
    /**
     * When the publishing task runs: frequency, timeout and initialDelay, as
     * in Backstage's scheduler config. Unset: every 10 minutes, a 5-minute
     * timeout, 3 minutes after startup.
     */
    schedule?: SchedulerServiceTaskScheduleDefinitionConfig;
  };
}
