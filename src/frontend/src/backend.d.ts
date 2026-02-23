import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface SkincareRoutine {
    applicationOrder: Array<string>;
    products: Array<string>;
    ingredients: Array<string>;
}
export interface RoutineAnalysisRequest {
    responses: QuestionnaireResponse;
    facialImages: Array<ExternalBlob>;
}
export interface QuestionnaireResponse {
    age: bigint;
    lifestyleFactors: Array<string>;
    concerns: Array<string>;
    skinType: string;
}
export interface UserData {
    responses: QuestionnaireResponse;
    facialImages: Array<ExternalBlob>;
    nightRoutine: SkincareRoutine;
    morningRoutine: SkincareRoutine;
}
export interface UserProfile {
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getAnalysisRequest(): Promise<RoutineAnalysisRequest>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getFacialImages(): Promise<Array<ExternalBlob>>;
    getQuestionnaire(): Promise<QuestionnaireResponse | null>;
    getUserData(): Promise<UserData | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    saveRoutines(morning: SkincareRoutine, night: SkincareRoutine): Promise<void>;
    submitQuestionnaire(response: QuestionnaireResponse): Promise<void>;
    uploadFacialImage(externalBlob: ExternalBlob): Promise<void>;
}
