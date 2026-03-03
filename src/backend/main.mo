import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Text "mo:core/Text";
import Error "mo:core/Error";
import Time "mo:core/Time";
import Array "mo:core/Array";
import List "mo:core/List";
import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import MixinStorage "blob-storage/Mixin";

actor {
  // Initialize the access control system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  // User Profile Type
  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  // User Profile Functions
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

  // Types
  type Category = {
    #fashion;
    #gadgets;
    #accessories;
    #trending;
    #newDrops;
  };

  type Product = {
    id : Nat;
    name : Text;
    description : Text;
    price : Nat; // in rupees
    category : Category;
    affiliateLink : Text;
    imageUrl : Text;
    isFeatured : Bool;
    sortOrder : Int;
    createdAt : Int;
  };

  module Product {
    public func compareBySortOrder(p1 : Product, p2 : Product) : Order.Order {
      Int.compare(p1.sortOrder, p2.sortOrder);
    };
  };

  type BlogPost = {
    id : Nat;
    title : Text;
    slug : Text;
    excerpt : Text;
    introText : Text;
    bodyContent : Text;
    featuredImageUrl : Text;
    category : Category;
    isPublished : Bool;
    metaTitle : Text;
    metaDescription : Text;
    createdAt : Int;
    updatedAt : Int;
  };

  // State
  var productsList = List.empty<Product>();
  var blogPostsList = List.empty<BlogPost>();
  var nextProductId = 10;
  var nextBlogPostId = 4;

  // Helper functions
  func categoryMatches(a : Category, b : Category) : Bool {
    switch (a, b) {
      case (#fashion, #fashion) { true };
      case (#gadgets, #gadgets) { true };
      case (#accessories, #accessories) { true };
      case (#trending, #trending) { true };
      case (#newDrops, #newDrops) { true };
      case (_) { false };
    };
  };

  // Public Query Functions (no auth required)
  public query ({ caller }) func getProducts() : async [Product] {
    productsList.toArray().sort(Product.compareBySortOrder);
  };

  public query ({ caller }) func getProductsByCategory(category : Category) : async [Product] {
    productsList.values().toArray().filter(
      func(p) { categoryMatches(p.category, category) }
    ).sort(Product.compareBySortOrder);
  };

  public query ({ caller }) func getFeaturedProduct() : async ?Product {
    productsList.values().find(func(p) { p.isFeatured });
  };

  public query ({ caller }) func getBlogPosts(publishedOnly : Bool) : async [BlogPost] {
    if (publishedOnly) {
      blogPostsList.values().toArray().filter(func(b) { b.isPublished });
    } else {
      blogPostsList.toArray();
    };
  };

  public query ({ caller }) func getBlogPostBySlug(slug : Text) : async ?BlogPost {
    blogPostsList.values().find(
      func(b) { Text.equal(b.slug, slug) and b.isPublished }
    );
  };

  // Admin-only Product Mutations
  public shared ({ caller }) func createProduct(
    name : Text,
    description : Text,
    price : Nat,
    category : Category,
    affiliateLink : Text,
    imageUrl : Text,
    sortOrder : Int
  ) : async Product {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create products");
    };

    let product : Product = {
      id = nextProductId;
      name = name;
      description = description;
      price = price;
      category = category;
      affiliateLink = affiliateLink;
      imageUrl = imageUrl;
      isFeatured = false;
      sortOrder = sortOrder;
      createdAt = Time.now();
    };

    productsList.add(product);
    nextProductId := nextProductId + 1;
    product;
  };

  public shared ({ caller }) func updateProduct(
    id : Nat,
    name : Text,
    description : Text,
    price : Nat,
    category : Category,
    affiliateLink : Text,
    imageUrl : Text,
    sortOrder : Int
  ) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update products");
    };

    let updatedList = productsList.map<Product, Product>(
      func(p) {
        if (p.id == id) {
          {
            id = p.id;
            name = name;
            description = description;
            price = price;
            category = category;
            affiliateLink = affiliateLink;
            imageUrl = imageUrl;
            isFeatured = p.isFeatured;
            sortOrder = sortOrder;
            createdAt = p.createdAt;
          };
        } else {
          p;
        };
      }
    );

    productsList := updatedList;
    true;
  };

  public shared ({ caller }) func deleteProduct(id : Nat) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete products");
    };

    productsList := productsList.filter<Product>(func(p) { p.id != id });
    true;
  };

  public shared ({ caller }) func setFeaturedProduct(id : Nat) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can set featured products");
    };

    // Clear all featured flags, then set the new one
    productsList := productsList.map<Product, Product>(
      func(p) {
        {
          id = p.id;
          name = p.name;
          description = p.description;
          price = p.price;
          category = p.category;
          affiliateLink = p.affiliateLink;
          imageUrl = p.imageUrl;
          isFeatured = (p.id == id);
          sortOrder = p.sortOrder;
          createdAt = p.createdAt;
        };
      }
    );
    true;
  };

  // Admin-only BlogPost Mutations
  public shared ({ caller }) func createBlogPost(
    title : Text,
    slug : Text,
    excerpt : Text,
    introText : Text,
    bodyContent : Text,
    featuredImageUrl : Text,
    category : Category,
    metaTitle : Text,
    metaDescription : Text
  ) : async BlogPost {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create blog posts");
    };

    let blogPost : BlogPost = {
      id = nextBlogPostId;
      title = title;
      slug = slug;
      excerpt = excerpt;
      introText = introText;
      bodyContent = bodyContent;
      featuredImageUrl = featuredImageUrl;
      category = category;
      isPublished = false;
      metaTitle = metaTitle;
      metaDescription = metaDescription;
      createdAt = Time.now();
      updatedAt = Time.now();
    };

    blogPostsList.add(blogPost);
    nextBlogPostId := nextBlogPostId + 1;
    blogPost;
  };

  public shared ({ caller }) func updateBlogPost(
    id : Nat,
    title : Text,
    slug : Text,
    excerpt : Text,
    introText : Text,
    bodyContent : Text,
    featuredImageUrl : Text,
    category : Category,
    metaTitle : Text,
    metaDescription : Text
  ) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update blog posts");
    };

    let updatedList = blogPostsList.map<BlogPost, BlogPost>(
      func(b) {
        if (b.id == id) {
          {
            id = b.id;
            title = title;
            slug = slug;
            excerpt = excerpt;
            introText = introText;
            bodyContent = bodyContent;
            featuredImageUrl = featuredImageUrl;
            category = category;
            isPublished = b.isPublished;
            metaTitle = metaTitle;
            metaDescription = metaDescription;
            createdAt = b.createdAt;
            updatedAt = Time.now();
          };
        } else {
          b;
        };
      }
    );

    blogPostsList := updatedList;
    true;
  };

  public shared ({ caller }) func deleteBlogPost(id : Nat) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete blog posts");
    };

    blogPostsList := blogPostsList.filter<BlogPost>(func(b) { b.id != id });
    true;
  };

  public shared ({ caller }) func publishBlogPost(id : Nat, isPublished : Bool) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can publish blog posts");
    };

    let updatedList = blogPostsList.map<BlogPost, BlogPost>(
      func(b) {
        if (b.id == id) {
          {
            id = b.id;
            title = b.title;
            slug = b.slug;
            excerpt = b.excerpt;
            introText = b.introText;
            bodyContent = b.bodyContent;
            featuredImageUrl = b.featuredImageUrl;
            category = b.category;
            isPublished = isPublished;
            metaTitle = b.metaTitle;
            metaDescription = b.metaDescription;
            createdAt = b.createdAt;
            updatedAt = Time.now();
          };
        } else {
          b;
        };
      }
    );

    blogPostsList := updatedList;
    true;
  };

  // Seed data (initialized in list literals)
  let initialProducts = [
    {
      id = 1;
      name = "Oversized Street Tee";
      description = "Drop-shoulder cotton tee with minimal graphic print";
      price = 499;
      category = #fashion;
      affiliateLink = "https://amzn.in/example1";
      imageUrl = "";
      isFeatured = false;
      sortOrder = 1;
      createdAt = Time.now();
    },
    {
      id = 2;
      name = "Y2K Chain Necklace";
      description = "Silver-tone layered chain — pure statement piece";
      price = 299;
      category = #accessories;
      affiliateLink = "https://amzn.in/example2";
      imageUrl = "";
      isFeatured = false;
      sortOrder = 2;
      createdAt = Time.now();
    },
    {
      id = 3;
      name = "Cargo Pants Olive";
      description = "Baggy fit utility cargo with zip pockets";
      price = 899;
      category = #fashion;
      affiliateLink = "https://amzn.in/example3";
      imageUrl = "";
      isFeatured = false;
      sortOrder = 3;
      createdAt = Time.now();
    },
    {
      id = 4;
      name = "Mini Bluetooth Speaker";
      description = "Loud compact speaker, 8hr battery, RGB vibes";
      price = 699;
      category = #gadgets;
      affiliateLink = "https://amzn.in/example4";
      imageUrl = "";
      isFeatured = false;
      sortOrder = 4;
      createdAt = Time.now();
    },
    {
      id = 5;
      name = "USB-C LED Desk Light";
      description = "Touch dimmer, clip-on, 3 colour temps";
      price = 449;
      category = #gadgets;
      affiliateLink = "https://amzn.in/example5";
      imageUrl = "";
      isFeatured = false;
      sortOrder = 5;
      createdAt = Time.now();
    },
    {
      id = 6;
      name = "Laptop Stand Foldable";
      description = "Aluminium build, adjustable height, ultra-light";
      price = 799;
      category = #gadgets;
      affiliateLink = "https://amzn.in/example6";
      imageUrl = "";
      isFeatured = false;
      sortOrder = 6;
      createdAt = Time.now();
    },
    {
      id = 7;
      name = "Cap — Washed Black";
      description = "Unstructured low-profile 6-panel cap, adjustable strap";
      price = 349;
      category = #fashion;
      affiliateLink = "https://amzn.in/example7";
      imageUrl = "";
      isFeatured = false;
      sortOrder = 7;
      createdAt = Time.now();
    },
    {
      id = 8;
      name = "Phone Grip Wallet";
      description = "Stick-on card holder + stand for any phone";
      price = 199;
      category = #accessories;
      affiliateLink = "https://amzn.in/example8";
      imageUrl = "";
      isFeatured = false;
      sortOrder = 8;
      createdAt = Time.now();
    },
    {
      id = 9;
      name = "Mechanical Keyboard TKL";
      description = "RGB tenkeyless, blue switches, under budget";
      price = 999;
      category = #trending;
      affiliateLink = "https://amzn.in/example9";
      imageUrl = "";
      isFeatured = true;
      sortOrder = 9;
      createdAt = Time.now();
    },
  ];

  let initialBlogPosts = [
    {
      id = 1;
      title = "5 Fashion Finds Under ₹500 That Actually Go Hard";
      slug = "fashion-finds-under-500";
      excerpt = "Your fit does NOT need to cost 5k. Here are 5 pieces that hit.";
      introText = "";
      bodyContent = "";
      featuredImageUrl = "";
      category = #fashion;
      isPublished = true;
      metaTitle = "";
      metaDescription = "";
      createdAt = Time.now();
      updatedAt = Time.now();
    },
    {
      id = 2;
      title = "Best Budget Gadgets Under ₹1000 for Your Setup";
      slug = "budget-gadgets-under-1000";
      excerpt = "Level up your desk setup without levelling up your credit card debt.";
      introText = "";
      bodyContent = "";
      featuredImageUrl = "";
      category = #gadgets;
      isPublished = true;
      metaTitle = "";
      metaDescription = "";
      createdAt = Time.now();
      updatedAt = Time.now();
    },
    {
      id = 3;
      title = "The Drop: This Week's Most Fire Accessories";
      slug = "fire-accessories-weekly-drop";
      excerpt = "Chains, grips, and add-ons that make you look like you spent 10x more.";
      introText = "";
      bodyContent = "";
      featuredImageUrl = "";
      category = #trending;
      isPublished = true;
      metaTitle = "";
      metaDescription = "";
      createdAt = Time.now();
      updatedAt = Time.now();
    },
  ];

  // Populate seed data
  productsList := List.fromArray(initialProducts);
  blogPostsList := List.fromArray(initialBlogPosts);
};
