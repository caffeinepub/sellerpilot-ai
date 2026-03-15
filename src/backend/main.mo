import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Time "mo:core/Time";
import List "mo:core/List";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Types
  public type Platform = {
    #meesho;
    #amazon;
    #flipkart;
  };

  public type Plan = {
    #free;
    #pro;
  };

  public type ProductListing = {
    id : Nat;
    title : Text;
    description : Text;
    platform : Platform;
    category : Text;
    keywords : [Text];
    createdAt : Time.Time;
    owner : Principal;
  };

  module ProductListing {
    public func compareByCreatedAt(l1 : ProductListing, l2 : ProductListing) : Order.Order {
      Nat.compare(l1.id, l2.id);
    };
  };

  public type ProfitCalculation = {
    id : Nat;
    productName : Text;
    costPrice : Float;
    sellingPrice : Float;
    platformFee : Float;
    shippingCost : Float;
    netProfit : Float;
    platform : Platform;
    createdAt : Time.Time;
    owner : Principal;
  };

  module ProfitCalculation {
    public func compareByCreatedAt(c1 : ProfitCalculation, c2 : ProfitCalculation) : Order.Order {
      Nat.compare(c1.id, c2.id);
    };
  };

  public type UserStats = {
    plan : Plan;
    usageCount : Nat;
    listingCount : Nat;
    calculationCount : Nat;
  };

  public type UserProfile = {
    name : Text;
  };

  // State
  let productListings = Map.empty<Nat, ProductListing>();
  let profitCalculations = Map.empty<Nat, ProfitCalculation>();
  let userPlans = Map.empty<Principal, Plan>();
  let userUsage = Map.empty<Principal, Nat>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  var nextListingId = 1;
  var nextCalculationId = 1;

  // Authorization
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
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

  // Product Listing CRUD
  public shared ({ caller }) func createListing(title : Text, description : Text, platform : Platform, category : Text, keywords : [Text]) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be user");
    };

    let listing : ProductListing = {
      id = nextListingId;
      title;
      description;
      platform;
      category;
      keywords;
      createdAt = Time.now();
      owner = caller;
    };

    productListings.add(nextListingId, listing);
    nextListingId += 1;
    listing.id;
  };

  public query ({ caller }) func getListing(id : Nat) : async ?ProductListing {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be user");
    };

    switch (productListings.get(id)) {
      case (null) { null };
      case (?listing) {
        if (listing.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view your own listings");
        };
        ?listing;
      };
    };
  };

  public query ({ caller }) func getUserListings(user : Principal) : async [ProductListing] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be user");
    };

    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own listings");
    };

    let filtered = List.fromIter<ProductListing>(
      productListings.values().filter(
        func(listing) { listing.owner == user }
      )
    );
    filtered.toArray();
  };

  public shared ({ caller }) func updateListing(id : Nat, title : Text, description : Text, platform : Platform, category : Text, keywords : [Text]) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be user");
    };

    switch (productListings.get(id)) {
      case (null) { Runtime.trap("Listing not found") };
      case (?listing) {
        if (listing.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only update your own listings");
        };

        let updated : ProductListing = {
          id;
          title;
          description;
          platform;
          category;
          keywords;
          createdAt = listing.createdAt;
          owner = listing.owner;
        };

        productListings.add(id, updated);
      };
    };
  };

  public shared ({ caller }) func deleteListing(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be user");
    };

    switch (productListings.get(id)) {
      case (null) { Runtime.trap("Listing not found") };
      case (?listing) {
        if (listing.owner != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only delete your own listings");
        };
        productListings.remove(id);
      };
    };
  };

  // Profit Calculator
  public shared ({ caller }) func saveCalculation(productName : Text, costPrice : Float, sellingPrice : Float, platformFee : Float, shippingCost : Float, netProfit : Float, platform : Platform) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be user");
    };

    let calculation : ProfitCalculation = {
      id = nextCalculationId;
      productName;
      costPrice;
      sellingPrice;
      platformFee;
      shippingCost;
      netProfit;
      platform;
      createdAt = Time.now();
      owner = caller;
    };

    profitCalculations.add(nextCalculationId, calculation);
    nextCalculationId += 1;
    calculation.id;
  };

  public query ({ caller }) func getUserCalculations(user : Principal) : async [ProfitCalculation] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be user");
    };

    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own calculations");
    };

    profitCalculations.values().toArray().filter(
      func(c) { c.owner == user }
    );
  };

  // Plan Management
  public shared ({ caller }) func upgradeToPro() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be user");
    };
    userPlans.add(caller, #pro);
  };

  public query ({ caller }) func getPlan() : async Plan {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be user");
    };

    switch (userPlans.get(caller)) {
      case (null) { #free };
      case (?plan) { plan };
    };
  };

  public shared ({ caller }) func incrementUsage() : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be user");
    };

    let plan = switch (userPlans.get(caller)) {
      case (null) { #free };
      case (?p) { p };
    };

    let currentUsage = switch (userUsage.get(caller)) {
      case (null) { 0 };
      case (?u) { u };
    };

    switch (plan) {
      case (#free) {
        if (currentUsage >= 5) { return false };
        userUsage.add(caller, currentUsage + 1);
        true;
      };
      case (#pro) {
        userUsage.add(caller, currentUsage + 1);
        true;
      };
    };
  };

  public query ({ caller }) func getUsage() : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be user");
    };

    switch (userUsage.get(caller)) {
      case (null) { 0 };
      case (?u) { u };
    };
  };

  public query ({ caller }) func getUserStats() : async UserStats {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Must be user");
    };

    let plan = switch (userPlans.get(caller)) {
      case (null) { #free };
      case (?p) { p };
    };

    let usage = switch (userUsage.get(caller)) {
      case (null) { 0 };
      case (?u) { u };
    };

    let listings = List.fromIter<ProductListing>(
      productListings.values().filter(
        func(listing) { listing.owner == caller }
      )
    );
    let listingCount = listings.size();

    let calculations = List.fromIter<ProfitCalculation>(
      profitCalculations.values().filter(
        func(calculation) { calculation.owner == caller }
      )
    );
    let calculationCount = calculations.size();

    {
      plan;
      usageCount = usage;
      listingCount;
      calculationCount;
    };
  };
};
