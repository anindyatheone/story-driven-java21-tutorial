import { useCallback } from 'react';
import axios from 'axios';
import { useTutorialStore } from '@/store/tutorialStore';
import type { ExecutionResult, CodeSubmission } from '@/types';

export function useCodeExecution() {
  const { setExecutionResult, setIsExecuting, isExecuting } = useTutorialStore();

  const executeCode = useCallback(async (submission: CodeSubmission): Promise<ExecutionResult> => {
    setIsExecuting(true);
    setExecutionResult(undefined);

    try {
      const response = await axios.post<ExecutionResult>('/api/execute', submission, {
        timeout: 30000,
        headers: { 'Content-Type': 'application/json' },
      });
      const result = response.data;
      setExecutionResult(result);
      return result;
    } catch (error: unknown) {
      let errorMessage = 'Execution failed. Check your connection.';
      if (axios.isAxiosError(error)) {
        if (error.code === 'ECONNABORTED') {
          errorMessage = 'Execution timed out after 30 seconds.';
        } else if (error.response?.data?.error) {
          errorMessage = error.response.data.error as string;
        } else if (!error.response) {
          errorMessage = 'Backend not reachable. Running in demo mode.';
        }
      }
      const failResult: ExecutionResult = {
        success: false,
        output: '',
        error: errorMessage,
        executionTime: 0,
      };
      setExecutionResult(failResult);
      return failResult;
    } finally {
      setIsExecuting(false);
    }
  }, [setExecutionResult, setIsExecuting]);

  return { executeCode, isExecuting };
}
