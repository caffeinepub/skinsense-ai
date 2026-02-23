import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Order "mo:core/Order";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  public type QuestionnaireResponse = {
    skinType : Text;
    concerns : [Text];
    age : Nat;
    lifestyleFactors : [Text];
  };

  public type SkincareRoutine = {
    products : [Text];
    ingredients : [Text];
    applicationOrder : [Text];
  };

  public type UserData = {
    responses : QuestionnaireResponse;
    facialImages : [Storage.ExternalBlob];
    morningRoutine : SkincareRoutine;
    nightRoutine : SkincareRoutine;
  };

  public type RoutineAnalysisRequest = {
    responses : QuestionnaireResponse;
    facialImages : [Storage.ExternalBlob];
  };

  public type RoutineAnalysisResponse = {
    morningRoutine : SkincareRoutine;
    nightRoutine : SkincareRoutine;
  };

  public type UserProfile = {
    name : Text;
  };

  let userData = Map.empty<Principal, UserData>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  module RoutineAnalysisResponse {
    public func compare(r1 : RoutineAnalysisResponse, r2 : RoutineAnalysisResponse) : Order.Order {
      #equal;
    };
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public shared ({ caller }) func submitQuestionnaire(response : QuestionnaireResponse) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can submit questionnaires");
    };
    let existingData = userData.get(caller);
    let emptyRoutine : SkincareRoutine = {
      products = [];
      ingredients = [];
      applicationOrder = [];
    };
    let newUserData : UserData = {
      responses = response;
      facialImages = switch (existingData) {
        case (null) { [] };
        case (?data) { data.facialImages };
      };
      morningRoutine = switch (existingData) {
        case (null) { emptyRoutine };
        case (?data) { data.morningRoutine };
      };
      nightRoutine = switch (existingData) {
        case (null) { emptyRoutine };
        case (?data) { data.nightRoutine };
      };
    };
    userData.add(caller, newUserData);
  };

  public shared ({ caller }) func uploadFacialImage(externalBlob : Storage.ExternalBlob) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can upload facial images");
    };
    let existingData = userData.get(caller);
    let emptyRoutine : SkincareRoutine = {
      products = [];
      ingredients = [];
      applicationOrder = [];
    };
    let newUserData : UserData = {
      responses = switch (existingData) {
        case (null) {
          {
            skinType = "Unknown";
            concerns = [];
            age = 0;
            lifestyleFactors = [];
          };
        };
        case (?data) { data.responses };
      };
      facialImages = switch (existingData) {
        case (null) { [externalBlob] };
        case (?data) { data.facialImages.concat([externalBlob]) };
      };
      morningRoutine = switch (existingData) {
        case (null) { emptyRoutine };
        case (?data) { data.morningRoutine };
      };
      nightRoutine = switch (existingData) {
        case (null) { emptyRoutine };
        case (?data) { data.nightRoutine };
      };
    };
    userData.add(caller, newUserData);
  };

  public shared ({ caller }) func saveRoutines(morning : SkincareRoutine, night : SkincareRoutine) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save routines");
    };
    switch (userData.get(caller)) {
      case (null) { Runtime.trap("No user data found. Please complete the questionnaire first.") };
      case (?existingData) {
        let newUserData : UserData = {
          responses = existingData.responses;
          facialImages = existingData.facialImages;
          morningRoutine = morning;
          nightRoutine = night;
        };
        userData.add(caller, newUserData);
      };
    };
  };

  public query ({ caller }) func getAnalysisRequest() : async RoutineAnalysisRequest {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can fetch analysis requests");
    };
    switch (userData.get(caller)) {
      case (null) { Runtime.trap("No user data found. Please complete the questionnaire first.") };
      case (?data) {
        {
          responses = data.responses;
          facialImages = data.facialImages;
        };
      };
    };
  };

  public query ({ caller }) func getUserData() : async ?UserData {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access user data");
    };
    userData.get(caller);
  };

  public query ({ caller }) func getFacialImages() : async [Storage.ExternalBlob] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access facial images");
    };
    switch (userData.get(caller)) {
      case (null) { [] };
      case (?data) { data.facialImages };
    };
  };

  public query ({ caller }) func getQuestionnaire() : async ?QuestionnaireResponse {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access questionnaire data");
    };
    switch (userData.get(caller)) {
      case (null) { null };
      case (?data) { ?data.responses };
    };
  };
};
