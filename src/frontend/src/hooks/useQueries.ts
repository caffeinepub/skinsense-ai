import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { QuestionnaireResponse, UserProfile, UserData, SkincareRoutine } from '../backend';
import { ExternalBlob } from '../backend';

// User Profile Queries
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

// Questionnaire Queries
export function useGetQuestionnaire() {
  const { actor, isFetching } = useActor();

  return useQuery<QuestionnaireResponse | null>({
    queryKey: ['questionnaire'],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getQuestionnaire();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSubmitQuestionnaire() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (response: QuestionnaireResponse) => {
      if (!actor) throw new Error('Actor not available');
      return actor.submitQuestionnaire(response);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['questionnaire'] });
      queryClient.invalidateQueries({ queryKey: ['userData'] });
    },
  });
}

// Image Upload Queries
export function useGetFacialImages() {
  const { actor, isFetching } = useActor();

  return useQuery<ExternalBlob[]>({
    queryKey: ['facialImages'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getFacialImages();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUploadFacialImage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (externalBlob: ExternalBlob) => {
      if (!actor) throw new Error('Actor not available');
      return actor.uploadFacialImage(externalBlob);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['facialImages'] });
      queryClient.invalidateQueries({ queryKey: ['userData'] });
    },
  });
}

// User Data Queries
export function useGetUserData() {
  const { actor, isFetching } = useActor();

  return useQuery<UserData | null>({
    queryKey: ['userData'],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getUserData();
    },
    enabled: !!actor && !isFetching,
  });
}

// Routines Queries
export function useSaveRoutines() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ morning, night }: { morning: SkincareRoutine; night: SkincareRoutine }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveRoutines(morning, night);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userData'] });
    },
  });
}
