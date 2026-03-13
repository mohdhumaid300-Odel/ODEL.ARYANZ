import Map "mo:core/Map";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";

actor {
  public type Category = { #tools; #fasteners; #electrical; #plumbing; #safety; #general };

  public type Product = {
    id : Nat;
    name : Text;
    description : Text;
    price : Float;
    category : Category;
    imageId : ?Text;
    stock : Nat;
    createdAt : Int;
  };

  module Product {
    public func compare(product1 : Product, product2 : Product) : Order.Order {
      Nat.compare(product1.id, product2.id);
    };
  };

  public type UserProfile = {
    name : Text;
  };

  let products = Map.empty<Nat, Product>();
  var nextProductId = 1;
  var isInitialized = false;

  // Authorization system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User profiles
  let userProfiles = Map.empty<Principal, UserProfile>();

  // Blob storage
  include MixinStorage();

  // User profile functions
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

  // Admin-only: Seed initial products
  public shared ({ caller }) func seedInitialProducts() : async () {
    if (isInitialized) { Runtime.trap("Already initialized") };
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can seed initial products");
    };

    let timestamp = Time.now();

    let initialProducts : [Product] = [
      {
        id = 1;
        name = "Hammer";
        description = "Sturdy claw hammer";
        price = 12.99;
        category = #tools;
        imageId = null;
        stock = 100;
        createdAt = timestamp;
      },
      {
        id = 2;
        name = "Screwdriver Set";
        description = "Flathead and Phillips set";
        price = 8.49;
        category = #tools;
        imageId = null;
        stock = 50;
        createdAt = timestamp;
      },
      {
        id = 3;
        name = "Nails (100 pack)";
        description = "Galvanized steel nails";
        price = 4.99;
        category = #fasteners;
        imageId = null;
        stock = 200;
        createdAt = timestamp;
      },
      {
        id = 4;
        name = "Copper Wire (50ft)";
        description = "Electrical grade copper wire";
        price = 19.99;
        category = #electrical;
        imageId = null;
        stock = 30;
        createdAt = timestamp;
      },
    ];

    for (product in initialProducts.values()) {
      products.add(product.id, product);
    };
    nextProductId := 5;
    isInitialized := true;
  };

  // Admin-only: Create product
  public shared ({ caller }) func createProduct(name : Text, description : Text, price : Float, category : Category, imageId : ?Text, stock : Nat) : async Nat {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can create products");
    };

    let product : Product = {
      id = nextProductId;
      name;
      description;
      price;
      category;
      imageId;
      stock;
      createdAt = Time.now();
    };

    products.add(nextProductId, product);
    nextProductId += 1;
    product.id;
  };

  // Admin-only: Update product
  public shared ({ caller }) func updateProduct(id : Nat, name : Text, description : Text, price : Float, category : Category, imageId : ?Text, stock : Nat) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update products");
    };

    switch (products.get(id)) {
      case (null) { Runtime.trap("Product not found") };
      case (?existingProduct) {
        let updatedProduct : Product = {
          id;
          name;
          description;
          price;
          category;
          imageId;
          stock;
          createdAt = existingProduct.createdAt;
        };
        products.add(id, updatedProduct);
      };
    };
  };

  // Admin-only: Delete product
  public shared ({ caller }) func deleteProduct(id : Nat) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can delete products");
    };

    if (not products.containsKey(id)) {
      Runtime.trap("Product not found");
    };

    products.remove(id);
  };

  // Public query: Get single product
  public query func getProduct(id : Nat) : async Product {
    switch (products.get(id)) {
      case (null) { Runtime.trap("Product not found") };
      case (?product) { product };
    };
  };

  // Public query: List all products
  public query func listProducts() : async [Product] {
    products.values().toArray().sort();
  };

  // Public query: Filter by category
  public query func filterByCategory(category : Category) : async [Product] {
    let filtered = products.values().toArray().filter(
      func(product) { product.category == category }
    );
    filtered;
  };

  // Public query: Search products
  public query func searchProducts(keyword : Text) : async [Product] {
    let lowerKeyword = keyword.toLower();
    let filtered = products.values().toArray().filter(
      func(product) {
        product.name.toLower().contains(#text lowerKeyword) or
        product.description.toLower().contains(#text lowerKeyword)
      }
    );
    filtered;
  };

  // Public query: Get all categories
  public query func getCategories() : async [Category] {
    [#tools, #fasteners, #electrical, #plumbing, #safety, #general];
  };
};
