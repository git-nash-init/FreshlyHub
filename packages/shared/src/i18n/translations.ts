/**
 * FreshlyHub 2.0 Multilingual Dictionary (English, Hindi, Bengali)
 * Zero em dashes across all user-facing copy.
 */

import type { Locale } from '../types';

export interface TranslationDict {
  brand: {
    name: string;
    tagline: string;
    deliveryIn: string;
  };
  nav: {
    home: string;
    categories: string;
    search: string;
    cart: string;
    orders: string;
    wallet: string;
    rewards: string;
    referral: string;
    support: string;
    profile: string;
    settings: string;
    wishlist: string;
    compare: string;
    track: string;
    hubs: string;
    deals: string;
    legal: string;
  };
  onboarding: {
    skip: string;
    next: string;
    getStarted: string;
    slide1Title: string;
    slide1Sub: string;
    slide2Title: string;
    slide2Sub: string;
    slide3Title: string;
    slide3Sub: string;
    prefsTitle: string;
  };
  auth: {
    signIn: string;
    signOut: string;
    guestContinue: string;
    phoneLabel: string;
    otpLabel: string;
    sendOtp: string;
    verifyOtp: string;
    resendOtp: string;
    emailLogin: string;
    passwordLabel: string;
    restoreDraft: string;
  };
  home: {
    deliverTo: string;
    changeLocation: string;
    searchPlaceholder: string;
    flashDeals: string;
    dealOfDay: string;
    shopByCategory: string;
    localAssamTitle: string;
    bestSellers: string;
    freshArrivals: string;
    localHubs: string;
    viewAll: string;
    add: string;
    outOfStock: string;
    notifyMe: string;
    notified: string;
  };
  search: {
    title: string;
    recent: string;
    clear: string;
    filters: string;
    sortBy: string;
    vegOnly: string;
    inStockOnly: string;
    dealsOnly: string;
    didYouMean: string;
    resultsCount: string;
  };
  pdp: {
    addToCart: string;
    added: string;
    selectVariant: string;
    origin: string;
    shelfLife: string;
    storage: string;
    specs: string;
    faqs: string;
    reviews: string;
    writeReview: string;
    submitReview: string;
    digitalBadge: string;
    compareAdd: string;
    compareAdded: string;
  };
  cart: {
    title: string;
    emptyTitle: string;
    emptySub: string;
    browseNow: string;
    freeDeliveryUnlocked: string;
    addMoreForFreeDelivery: string;
    applyCoupon: string;
    removeCoupon: string;
    billDetails: string;
    itemTotal: string;
    mrpSavings: string;
    couponDiscount: string;
    deliveryFee: string;
    handlingFee: string;
    walletUsed: string;
    grandTotal: string;
    proceedCheckout: string;
    instructionsPlaceholder: string;
  };
  checkout: {
    title: string;
    selectAddress: string;
    addNewAddress: string;
    deliverySlot: string;
    paymentMethod: string;
    useWallet: string;
    codChangeLabel: string;
    placeOrder: string;
    placingOrder: string;
    upiTitle: string;
    razorpayTitle: string;
    cardTitle: string;
    walletTitle: string;
    codTitle: string;
    offlineTitle: string;
  };
  orders: {
    title: string;
    active: string;
    past: string;
    trackOrder: string;
    reorder: string;
    cancelOrder: string;
    requestRefund: string;
    downloadGuide: string;
    otpHandover: string;
    callRider: string;
    chatRider: string;
    hubLabel: string;
  };
  wallet: {
    title: string;
    availableBalance: string;
    addFund: string;
    bonusNote: string;
    recentLedger: string;
    loyaltyTitle: string;
    pointsAvailable: string;
    convertPoints: string;
    convertRate: string;
    referralTitle: string;
    copyCode: string;
    codeCopied: string;
  };
  support: {
    title: string;
    chatTab: string;
    ticketsTab: string;
    faqTab: string;
    newTicket: string;
    submitTicket: string;
    typeMessage: string;
    send: string;
  };
  settings: {
    title: string;
    language: string;
    currency: string;
    appearance: string;
    lightMode: string;
    darkMode: string;
    liteMode: string;
    liteModeDesc: string;
    stateDebugger: string;
    legalLinks: string;
  };
  states: {
    empty: string;
    loading: string;
    error: string;
    offline: string;
    slow: string;
    noResults: string;
    permissionDenied: string;
    sessionExpired: string;
    validationError: string;
    success: string;
    retry: string;
    enableLite: string;
    enterPincodeManually: string;
  };
  legal: {
    tos: string;
    privacy: string;
    refund: string;
    returnPolicy: string;
    cancellation: string;
    about: string;
    rightsReserved: string;
  };
}

export const TRANSLATIONS: Record<Locale, TranslationDict> = {
  en: {
    brand: {
      name: 'FreshlyHub',
      tagline: 'Assam morning harvest at your doorstep',
      deliveryIn: 'mins',
    },
    nav: {
      home: 'Home',
      categories: 'Categories',
      search: 'Search',
      cart: 'Cart',
      orders: 'Orders',
      wallet: 'Wallet',
      rewards: 'Rewards',
      referral: 'Refer & Earn',
      support: 'Support',
      profile: 'Profile',
      settings: 'Settings',
      wishlist: 'Wishlist',
      compare: 'Compare',
      track: 'Track Order',
      hubs: 'Local Hubs',
      deals: 'Deals',
      legal: 'Policies',
    },
    onboarding: {
      skip: 'Skip',
      next: 'Continue',
      getStarted: 'Start Shopping Fresh',
      slide1Title: 'Morning bazaar freshness in 12 minutes',
      slide1Sub: 'Direct river fish from Uzan Bazaar, organic xaak from Beltola, and chilled morning dairy packed at dawn.',
      slide2Title: 'Multi-hub carts, one calm checkout',
      slide2Sub: 'Shop across Guwahati Club, Silpukhuri, Dispur, and Panbazaar stores with clear ETA minutes and upfront savings.',
      slide3Title: 'Protected by Freshness Guarantee',
      slide3Sub: 'Track your rider live with handover OTP protection and get instant wallet refunds if quality ever falls short.',
      prefsTitle: 'Pick what you shop most often',
    },
    auth: {
      signIn: 'Sign In',
      signOut: 'Sign Out',
      guestContinue: 'Continue as Guest',
      phoneLabel: 'Mobile Number',
      otpLabel: 'Verification Code',
      sendOtp: 'Send OTP',
      verifyOtp: 'Verify & Continue',
      resendOtp: 'Resend code',
      emailLogin: 'Use Email & Password',
      passwordLabel: 'Password',
      restoreDraft: 'Sign In and Restore Draft',
    },
    home: {
      deliverTo: 'Delivering to',
      changeLocation: 'Change',
      searchPlaceholder: 'Search Rohu, Poi Xaak, Paneer, Joha Rice...',
      flashDeals: 'Flash Harvest Deals',
      dealOfDay: 'Deal of the Day',
      shopByCategory: 'Shop by Department',
      localAssamTitle: 'Local Assam Specials',
      bestSellers: 'Household Bestsellers',
      freshArrivals: 'New at the Hub',
      localHubs: 'Nearby FreshlyHub Stores',
      viewAll: 'View all',
      add: 'ADD',
      outOfStock: 'Sold out',
      notifyMe: 'Notify',
      notified: 'Alert set',
    },
    search: {
      title: 'Search Catalog',
      recent: 'Recent Searches',
      clear: 'Clear',
      filters: 'Filters',
      sortBy: 'Sort by',
      vegOnly: 'Veg only',
      inStockOnly: 'In stock',
      dealsOnly: 'On deal',
      didYouMean: 'Did you mean',
      resultsCount: 'items found',
    },
    pdp: {
      addToCart: 'Add to Basket',
      added: 'In Basket',
      selectVariant: 'Choose pack size',
      origin: 'Origin',
      shelfLife: 'Shelf life',
      storage: 'Storage care',
      specs: 'Specifications',
      faqs: 'Frequently asked',
      reviews: 'Customer reviews',
      writeReview: 'Write a review',
      submitReview: 'Post Review',
      digitalBadge: 'Instant PDF Download',
      compareAdd: 'Compare',
      compareAdded: 'Comparing',
    },
    cart: {
      title: 'Your Basket',
      emptyTitle: 'Your basket is waiting for fresh picks',
      emptySub: 'Nothing has been added yet. Start with morning greens, chilled dairy, or river fish from your nearest hub.',
      browseNow: 'Browse Fresh Picks',
      freeDeliveryUnlocked: 'Free express delivery unlocked',
      addMoreForFreeDelivery: 'Add more for free delivery',
      applyCoupon: 'Apply',
      removeCoupon: 'Remove',
      billDetails: 'Bill Summary',
      itemTotal: 'Item Total',
      mrpSavings: 'MRP Savings',
      couponDiscount: 'Coupon Discount',
      deliveryFee: 'Delivery Fee',
      handlingFee: 'Eco Pack & Handling',
      walletUsed: 'Wallet Applied',
      grandTotal: 'To Pay',
      proceedCheckout: 'Proceed to Checkout',
      instructionsPlaceholder: 'Add doorstep note (example: ring bell once, keep bag on stool)',
    },
    checkout: {
      title: 'Checkout',
      selectAddress: 'Delivery Address',
      addNewAddress: 'Add Address',
      deliverySlot: 'Choose Arrival Slot',
      paymentMethod: 'Payment Method',
      useWallet: 'Use FreshlyHub Wallet balance',
      codChangeLabel: 'Need change for cash note? (optional)',
      placeOrder: 'Place Order',
      placingOrder: 'Confirming with hub...',
      upiTitle: 'UPI (GPay, PhonePe, Paytm)',
      razorpayTitle: 'Razorpay Checkout',
      cardTitle: 'Debit / Credit Card',
      walletTitle: 'FreshlyHub Wallet',
      codTitle: 'Cash on Delivery',
      offlineTitle: 'Offline Bank Transfer',
    },
    orders: {
      title: 'Your Orders',
      active: 'Active',
      past: 'Past Orders',
      trackOrder: 'Track Live',
      reorder: 'Reorder',
      cancelOrder: 'Cancel Order',
      requestRefund: 'Report Issue / Refund',
      downloadGuide: 'Download PDF Guide',
      otpHandover: 'Handover OTP',
      callRider: 'Call Rider',
      chatRider: 'Message Rider',
      hubLabel: 'Fulfilled by',
    },
    wallet: {
      title: 'FreshlyHub Wallet',
      availableBalance: 'Available Balance',
      addFund: 'Add Money',
      bonusNote: 'Add ₹1,000 or more to unlock 5% bonus balance automatically.',
      recentLedger: 'Wallet Ledger',
      loyaltyTitle: 'Loyalty Points',
      pointsAvailable: 'Points Balance',
      convertPoints: 'Convert to Wallet',
      convertRate: '2 points = ₹1 wallet cash (min 100 pts)',
      referralTitle: 'Refer Friends, Earn ₹75 Each',
      copyCode: 'Copy Code',
      codeCopied: 'Copied',
    },
    support: {
      title: 'Help & Support',
      chatTab: 'Chats',
      ticketsTab: 'Tickets',
      faqTab: 'FAQs',
      newTicket: 'Raise Support Ticket',
      submitTicket: 'Submit Ticket',
      typeMessage: 'Write a message...',
      send: 'Send',
    },
    settings: {
      title: 'Preferences & Policies',
      language: 'Language',
      currency: 'Currency',
      appearance: 'Appearance',
      lightMode: 'Light (Cream Ivory)',
      darkMode: 'Dark (Forest Night)',
      liteMode: 'Slow Network Lite Mode',
      liteModeDesc: 'Shows crisp color tiles instead of large photos to save mobile data.',
      stateDebugger: 'UI State Inspector (10 Mandatory States)',
      legalLinks: 'Legal & Trust Policies',
    },
    states: {
      empty: 'Empty',
      loading: 'Loading',
      error: 'Error',
      offline: 'No Internet',
      slow: 'Slow Network',
      noResults: 'No Results',
      permissionDenied: 'Permission Denied',
      sessionExpired: 'Session Expired',
      validationError: 'Form Validation',
      success: 'Success',
      retry: 'Retry Now',
      enableLite: 'Enable Lite Mode',
      enterPincodeManually: 'Enter Pincode Manually',
    },
    legal: {
      tos: 'Terms of Service',
      privacy: 'Privacy Policy',
      refund: 'Refund Policy',
      returnPolicy: 'Return Policy',
      cancellation: 'Cancellation Policy',
      about: 'About FreshlyHub',
      rightsReserved: 'FreshlyHub Guwahati. All rights reserved.',
    },
  },
  hi: {
    brand: {
      name: 'FreshlyHub',
      tagline: 'असम की ताज़ा सुबह की फसल सीधे आपके घर',
      deliveryIn: 'मिनट',
    },
    nav: {
      home: 'होम',
      categories: 'श्रेणियां',
      search: 'खोजें',
      cart: 'टोकरी',
      orders: 'ऑर्डर',
      wallet: 'वॉलेट',
      rewards: 'रिवॉर्ड्स',
      referral: 'रेफर और कमाएं',
      support: 'सहायता',
      profile: 'प्रोफाइल',
      settings: 'सेटिंग्स',
      wishlist: 'पसंदीदा',
      compare: 'तुलना',
      track: 'ट्रैक ऑर्डर',
      hubs: 'लोकल हब',
      deals: 'ऑफर',
      legal: 'नीतियां',
    },
    onboarding: {
      skip: 'छोड़ें',
      next: 'आगे बढ़ें',
      getStarted: 'ताज़ा खरीदारी शुरू करें',
      slide1Title: '12 मिनट में सुबह के बाज़ार जैसी ताज़गी',
      slide1Sub: 'उज़ान बाज़ार की ताज़ा नदी मछली, बेलतोला की हरी साग और ठंडा दूध सीधे आपके दरवाज़े पर।',
      slide2Title: 'कई हब, एक आसान चेकआउट',
      slide2Sub: 'गुवाहाटी क्लब, सिल्पुखुरी, दिसपुर और पानबाज़ार स्टोर से स्पष्ट समय और बचत के साथ ऑर्डर करें।',
      slide3Title: 'ताज़गी गारंटी की सुरक्षा',
      slide3Sub: 'OTP सुरक्षा के साथ राइडर को लाइव ट्रैक करें और गुणवत्ता में कमी पर तुरंत वॉलेट रिफंड पाएं।',
      prefsTitle: 'अपनी पसंदीदा श्रेणियां चुनें',
    },
    auth: {
      signIn: 'साइन इन',
      signOut: 'लॉग आउट',
      guestContinue: 'अतिथि के रूप में आगे बढ़ें',
      phoneLabel: 'मोबाइल नंबर',
      otpLabel: 'सत्यापन कोड (OTP)',
      sendOtp: 'OTP भेजें',
      verifyOtp: 'सत्यापित करें',
      resendOtp: 'कोड फिर भेजें',
      emailLogin: 'ईमेल और पासवर्ड से लॉगिन',
      passwordLabel: 'पासवर्ड',
      restoreDraft: 'लॉगिन करें और ड्राफ्ट वापस लाएं',
    },
    home: {
      deliverTo: 'डिलीवरी स्थान',
      changeLocation: 'बदलें',
      searchPlaceholder: 'रोहू, पोई साग, पनीर, जोहा चावल खोजें...',
      flashDeals: 'फ्लैश ताज़ा डील',
      dealOfDay: 'आज का खास ऑफर',
      shopByCategory: 'विभाग के अनुसार खरीदें',
      localAssamTitle: 'असम विशेष उत्पाद',
      bestSellers: 'सबसे ज़्यादा खरीदे गए',
      freshArrivals: 'हब में नया',
      localHubs: 'नज़दीकी FreshlyHub स्टोर',
      viewAll: 'सभी देखें',
      add: 'जोड़ें',
      outOfStock: 'स्टॉक समाप्त',
      notifyMe: 'सूचित करें',
      notified: 'अलर्ट चालू',
    },
    search: {
      title: 'कैटलॉग खोजें',
      recent: 'हाल की खोज',
      clear: 'साफ़ करें',
      filters: 'फ़िल्टर',
      sortBy: 'क्रमबद्ध करें',
      vegOnly: 'केवल शाकाहारी',
      inStockOnly: 'स्टॉक में उपलब्ध',
      dealsOnly: 'ऑफर वाले',
      didYouMean: 'क्या आपका मतलब था',
      resultsCount: 'उत्पाद मिले',
    },
    pdp: {
      addToCart: 'टोकरी में जोड़ें',
      added: 'टोकरी में है',
      selectVariant: 'पैक आकार चुनें',
      origin: 'उत्पत्ति स्थान',
      shelfLife: 'शेल्फ लाइफ',
      storage: 'सुरक्षित रखें',
      specs: 'विवरण',
      faqs: 'सामान्य प्रश्न',
      reviews: 'ग्राहक समीक्षाएं',
      writeReview: 'समीक्षा लिखें',
      submitReview: 'समीक्षा भेजें',
      digitalBadge: 'तुरंत PDF डाउनलोड',
      compareAdd: 'तुलना करें',
      compareAdded: 'तुलना सूची में',
    },
    cart: {
      title: 'आपकी टोकरी',
      emptyTitle: 'आपकी टोकरी अभी खाली है',
      emptySub: 'ताज़ी सब्ज़ी, डेयरी या मछली जोड़कर शुरुआत करें।',
      browseNow: 'ताज़ा उत्पाद देखें',
      freeDeliveryUnlocked: 'मुफ़्त एक्सप्रेस डिलीवरी मिल गई',
      addMoreForFreeDelivery: 'मुफ़्त डिलीवरी के लिए और जोड़ें',
      applyCoupon: 'लागू करें',
      removeCoupon: 'हटाएं',
      billDetails: 'बिल विवरण',
      itemTotal: 'कुल उत्पाद मूल्य',
      mrpSavings: 'MRP बचत',
      couponDiscount: 'कूपन छूट',
      deliveryFee: 'डिलीवरी शुल्क',
      handlingFee: 'इको पैक एवं हैंडलिंग',
      walletUsed: 'वॉलेट से भुगतान',
      grandTotal: 'देय राशि',
      proceedCheckout: 'चेकआउट पर जाएं',
      instructionsPlaceholder: 'डिलीवरी निर्देश लिखें (जैसे: एक बार घंटी बजाएं)',
    },
    checkout: {
      title: 'चेकआउट',
      selectAddress: 'डिलीवरी पता चुनें',
      addNewAddress: 'नया पता जोड़ें',
      deliverySlot: 'डिलीवरी समय चुनें',
      paymentMethod: 'भुगतान का तरीका',
      useWallet: 'FreshlyHub वॉलेट बैलेंस उपयोग करें',
      codChangeLabel: 'नकद के लिए छुट्टे चाहिए? (वैकल्पिक)',
      placeOrder: 'ऑर्डर करें',
      placingOrder: 'ऑर्डर कन्फर्म हो रहा है...',
      upiTitle: 'UPI (GPay, PhonePe, Paytm)',
      razorpayTitle: 'Razorpay चेकआउट',
      cardTitle: 'डेबिट / क्रेडिट कार्ड',
      walletTitle: 'FreshlyHub वॉलेट',
      codTitle: 'कैश ऑन डिलीवरी',
      offlineTitle: 'ऑफलाइन बैंक ट्रांसफर',
    },
    orders: {
      title: 'आपके ऑर्डर',
      active: 'चालू ऑर्डर',
      past: 'पिछले ऑर्डर',
      trackOrder: 'लाइव ट्रैक',
      reorder: 'फिर से ऑर्डर करें',
      cancelOrder: 'ऑर्डर रद्द करें',
      requestRefund: 'समस्या / रिफंड अनुरोध',
      downloadGuide: 'PDF गाइड डाउनलोड करें',
      otpHandover: 'हैंडओवर OTP',
      callRider: 'राइडर को कॉल करें',
      chatRider: 'राइडर को संदेश भेजें',
      hubLabel: 'स्टोर हब',
    },
    wallet: {
      title: 'FreshlyHub वॉलेट',
      availableBalance: 'उपलब्ध बैलेंस',
      addFund: 'पैसे जोड़ें',
      bonusNote: '₹1,000 या अधिक जोड़ने पर 5% बोनस तुरंत पाएं।',
      recentLedger: 'लेनदेन विवरण',
      loyaltyTitle: 'लॉयल्टी पॉइंट्स',
      pointsAvailable: 'उपलब्ध पॉइंट्स',
      convertPoints: 'वॉलेट में बदलें',
      convertRate: '2 पॉइंट्स = ₹1 वॉलेट कैश (न्यूनतम 100 पॉइंट्स)',
      referralTitle: 'दोस्तों को रेफर करें, ₹75 कमाएं',
      copyCode: 'कोड कॉपी करें',
      codeCopied: 'कॉपी हो गया',
    },
    support: {
      title: 'मदद और सहायता',
      chatTab: 'चैट',
      ticketsTab: 'टिकट',
      faqTab: 'प्रश्न',
      newTicket: 'नया टिकट बनाएं',
      submitTicket: 'टिकट भेजें',
      typeMessage: 'संदेश लिखें...',
      send: 'भेजें',
    },
    settings: {
      title: 'सेटिंग्स और नीतियां',
      language: 'भाषा',
      currency: 'मुद्रा',
      appearance: 'थीम',
      lightMode: 'लाइट (क्रीम आइवरी)',
      darkMode: 'डार्क (फॉरेस्ट नाइट)',
      liteMode: 'धीमे नेटवर्क हेतु लाइट मोड',
      liteModeDesc: 'मोबाइल डेटा बचाने के लिए बड़े चित्रों की जगह रंगीन कार्ड दिखाता है।',
      stateDebugger: 'UI स्टेट इंस्पेक्टर (10 अनिवार्य अवस्थाएं)',
      legalLinks: 'कानूनी एवं विश्वास नीतियां',
    },
    states: {
      empty: 'खाली अवस्था',
      loading: 'लोड हो रहा है',
      error: 'त्रुटि',
      offline: 'इंटरनेट बंद',
      slow: 'धीमा नेटवर्क',
      noResults: 'कोई परिणाम नहीं',
      permissionDenied: 'अनुमति अस्वीकृत',
      sessionExpired: 'सत्र समाप्त',
      validationError: 'फ़ॉर्म त्रुटि',
      success: 'सफल',
      retry: 'फिर प्रयास करें',
      enableLite: 'लाइट मोड चालू करें',
      enterPincodeManually: 'पिनकोड खुद दर्ज करें',
    },
    legal: {
      tos: 'सेवा की शर्तें',
      privacy: 'गोपनीयता नीति',
      refund: 'रिफंड नीति',
      returnPolicy: 'रिटर्न नीति',
      cancellation: 'रद्दीकरण नीति',
      about: 'FreshlyHub के बारे में',
      rightsReserved: 'FreshlyHub गुवाहाटी। सर्वाधिकार सुरक्षित।',
    },
  },
  bn: {
    brand: {
      name: 'FreshlyHub',
      tagline: 'অসমের সকালের টাটকা ফসল সরাসরি আপনার দোরগোড়ায়',
      deliveryIn: 'মিনিট',
    },
    nav: {
      home: 'হোম',
      categories: 'বিভাগ',
      search: 'খুঁজুন',
      cart: 'ঝুড়ি',
      orders: 'অর্ডার',
      wallet: 'ওয়ালেট',
      rewards: 'রিওয়ার্ডস',
      referral: 'রেফার ও আয়',
      support: 'সহায়তা',
      profile: 'প্রোফাইল',
      settings: 'সেটিংস',
      wishlist: 'পছন্দতালিকা',
      compare: 'তুলনা',
      track: 'ট্র্যাক করুন',
      hubs: 'স্থানীয় হাব',
      deals: 'অফার',
      legal: 'নীতিমালা',
    },
    onboarding: {
      skip: 'এড়িয়ে যান',
      next: 'এগিয়ে যান',
      getStarted: 'টাটকা কেনাকাটা শুরু করুন',
      slide1Title: '১২ মিনিটে সকালের বাজারের টাটকা স্বাদ',
      slide1Sub: 'উজান বাজারের নদীর মাছ, বেলতলার টাটকা শাক এবং ঠান্ডা দুধ সরাসরি আপনার বাড়িতে।',
      slide2Title: 'একাধিক হাব, একটি সহজ চেকআউট',
      slide2Sub: 'গুয়াহাটি ক্লাব, শিলপুখুরি, দিসপুর ও পানবাজার স্টোর থেকে নির্দিষ্ট সময় ও ছাড় সহ অর্ডার করুন।',
      slide3Title: 'টাটকা পণ্যের নিশ্চয়তা',
      slide3Sub: 'OTP সুরক্ষা সহ রাইডার লাইভ ট্র্যাক করুন এবং মানের ঘাটতি থাকলে দ্রুত ওয়ালেট রিফান্ড পান।',
      prefsTitle: 'আপনার পছন্দের বিভাগ বেছে নিন',
    },
    auth: {
      signIn: 'সাইন ইন',
      signOut: 'সাইন আউট',
      guestContinue: 'অতিথি হিসেবে চালিয়ে যান',
      phoneLabel: 'মোবাইল নম্বর',
      otpLabel: 'যাচাইকরণ কোড (OTP)',
      sendOtp: 'OTP পাঠান',
      verifyOtp: 'যাচাই করুন',
      resendOtp: 'আবার কোড পাঠান',
      emailLogin: 'ইমেল ও পাসওয়ার্ড দিয়ে লগইন',
      passwordLabel: 'পাসওয়ার্ড',
      restoreDraft: 'সাইন ইন ও ড্রাফট পুনরুদ্ধার করুন',
    },
    home: {
      deliverTo: 'ডেলিভারি ঠিকানা',
      changeLocation: 'পরিবর্তন',
      searchPlaceholder: 'রুই মাছ, পুঁই শাক, পনির, জোহা চাল খুঁজুন...',
      flashDeals: 'ফ্ল্যাশ হারভেস্ট ডিল',
      dealOfDay: 'আজকের সেরা অফার',
      shopByCategory: 'বিভাগ অনুযায়ী কিনুন',
      localAssamTitle: 'অসমের বিশেষ সংগ্রহ',
      bestSellers: 'সবচেয়ে জনপ্রিয় পণ্য',
      freshArrivals: 'হাবে নতুন এসেছে',
      localHubs: 'নিকটস্থ FreshlyHub হাব',
      viewAll: 'সব দেখুন',
      add: 'যোগ',
      outOfStock: 'স্টক শেষ',
      notifyMe: 'জানান',
      notified: 'অ্যালার্ট চালু',
    },
    search: {
      title: 'পণ্য খুঁজুন',
      recent: 'সাম্প্রতিক অনুসন্ধান',
      clear: 'মুছুন',
      filters: 'ফিল্টার',
      sortBy: 'সাজান',
      vegOnly: 'শুধু নিরামিষ',
      inStockOnly: 'স্টকে আছে',
      dealsOnly: 'ছাড়ের পণ্য',
      didYouMean: 'আপনি কি খুঁজছেন',
      resultsCount: 'টি পণ্য পাওয়া গেছে',
    },
    pdp: {
      addToCart: 'ঝুড়িতে যোগ করুন',
      added: 'ঝুড়িতে আছে',
      selectVariant: 'প্যাকের মাপ বাছুন',
      origin: 'উৎস',
      shelfLife: 'স্থায়িত্বকাল',
      storage: 'সংরক্ষণ বিধি',
      specs: 'বৈশিষ্ট্য',
      faqs: 'সাধারণ প্রশ্ন',
      reviews: 'গ্রাহকের মতামত',
      writeReview: 'মতামত লিখুন',
      submitReview: 'জমা দিন',
      digitalBadge: 'তাৎক্ষণিক PDF ডাউনলোড',
      compareAdd: 'তুলনা',
      compareAdded: 'তুলনায় আছে',
    },
    cart: {
      title: 'আপনার ঝুড়ি',
      emptyTitle: 'আপনার ঝুড়ি এখন খালি',
      emptySub: 'টাটকা শাকসবজি, মাছ বা দুধ যোগ করে শুরু করুন।',
      browseNow: 'টাটকা পণ্য দেখুন',
      freeDeliveryUnlocked: 'বিনামূল্যে এক্সপ্রেস ডেলিভারি চালু হয়েছে',
      addMoreForFreeDelivery: 'ফ্রি ডেলিভারির জন্য আরও যোগ করুন',
      applyCoupon: 'প্রয়োগ',
      removeCoupon: 'সরাও',
      billDetails: 'বিলের হিসাব',
      itemTotal: 'পণ্যের মোট মূল্য',
      mrpSavings: 'MRP সাশ্রয়',
      couponDiscount: 'কুপন ছাড়',
      deliveryFee: 'ডেলিভারি ফি',
      handlingFee: 'ইকো প্যাক ও হ্যান্ডলিং',
      walletUsed: 'ওয়ালেট ব্যবহার',
      grandTotal: 'পরিশোধযোগ্য',
      proceedCheckout: 'চেকআউট করুন',
      instructionsPlaceholder: 'ডেলিভারি নোট লিখুন (যেমন: একবার বেল বাজাবেন)',
    },
    checkout: {
      title: 'চেকআউট',
      selectAddress: 'ডেলিভারি ঠিকানা বাছুন',
      addNewAddress: 'নতুন ঠিকানা যোগ করুন',
      deliverySlot: 'পৌঁছানোর সময় বাছুন',
      paymentMethod: 'পেমেন্ট পদ্ধতি',
      useWallet: 'FreshlyHub ওয়ালেট ব্যালেন্স ব্যবহার করুন',
      codChangeLabel: 'নগদ টাকার খুচরা দরকার? (ঐচ্ছিক)',
      placeOrder: 'অর্ডার নিশ্চিত করুন',
      placingOrder: 'হাব নিশ্চিত করছে...',
      upiTitle: 'UPI (GPay, PhonePe, Paytm)',
      razorpayTitle: 'Razorpay চেকআউট',
      cardTitle: 'ডেবিট / ক্রেডিট কার্ড',
      walletTitle: 'FreshlyHub ওয়ালেট',
      codTitle: 'ক্যাশ অন ডেলিভারি',
      offlineTitle: 'অফলাইন ব্যাংক ট্রান্সফার',
    },
    orders: {
      title: 'আপনার অর্ডার',
      active: 'চলমান অর্ডার',
      past: 'পূর্ববর্তী অর্ডার',
      trackOrder: 'লাইভ ট্র্যাক',
      reorder: 'আবার অর্ডার করুন',
      cancelOrder: 'অর্ডার বাতিল',
      requestRefund: 'সমস্যা / রিফান্ড আবেদন',
      downloadGuide: 'PDF গাইড ডাউনলোড করুন',
      otpHandover: 'হ্যান্ডওভার OTP',
      callRider: 'রাইডারকে কল',
      chatRider: 'রাইডারকে বার্তা',
      hubLabel: 'হাব স্টোর',
    },
    wallet: {
      title: 'FreshlyHub ওয়ালেট',
      availableBalance: 'উপলব্ধ ব্যালেন্স',
      addFund: 'টাকা যোগ করুন',
      bonusNote: '₹১,০০০ বা তার বেশি যোগ করলে ৫% বোনাস সাথে সাথে পান।',
      recentLedger: 'লেনদেনের তালিকা',
      loyaltyTitle: 'লয়ালটি পয়েন্ট',
      pointsAvailable: 'উপলব্ধ পয়েন্ট',
      convertPoints: 'ওয়ালেটে রূপান্তর করুন',
      convertRate: '২ পয়েন্ট = ₹১ ওয়ালেট ক্যাশ (ন্যূনতম ১০০ পয়েন্ট)',
      referralTitle: 'বন্ধুদের রেফার করে ₹৭৫ করে পান',
      copyCode: 'কোড কপি করুন',
      codeCopied: 'কপি হয়েছে',
    },
    support: {
      title: 'সাহায্য ও সহায়তা',
      chatTab: 'চ্যাট',
      ticketsTab: 'টিকিট',
      faqTab: 'প্রশ্নোত্তর',
      newTicket: 'নতুন টিকিট খুলুন',
      submitTicket: 'টিকিট জমা দিন',
      typeMessage: 'বার্তা লিখুন...',
      send: 'পাঠান',
    },
    settings: {
      title: 'সেটিংস ও নীতিমালা',
      language: 'ভাষা',
      currency: 'মুদ্রা',
      appearance: 'থিম',
      lightMode: 'লাইট (ক্রিম আইভরি)',
      darkMode: 'ডার্ক (ফরেস্ট নাইট)',
      liteMode: 'ধীর নেটওয়ার্কের জন্য লাইট মোড',
      liteModeDesc: 'ডেটা বাঁচাতে বড় ছবির বদলে রঙিন কার্ড দেখাবে।',
      stateDebugger: 'UI স্টেট ইন্সপেক্টর (১০টি বাধ্যতামূলক অবস্থা)',
      legalLinks: 'আইনি ও বিশ্বাস নীতিমালা',
    },
    states: {
      empty: 'খালি',
      loading: 'লোড হচ্ছে',
      error: 'ত্রুটি',
      offline: 'ইন্টারনেট নেই',
      slow: 'ধীর নেটওয়ার্ক',
      noResults: 'ফলাফল নেই',
      permissionDenied: 'অনুমতি বাতিল',
      sessionExpired: 'সেশন শেষ',
      validationError: 'ফর্ম ত্রুটি',
      success: 'সফল',
      retry: 'আবার চেষ্টা করুন',
      enableLite: 'লাইট মোড চালু করুন',
      enterPincodeManually: 'পিনকোড নিজে লিখুন',
    },
    legal: {
      tos: 'সেবার শর্তাবলী',
      privacy: 'গোপনীয়তা নীতি',
      refund: 'রিফান্ড নীতি',
      returnPolicy: 'রিটার্ন নীতি',
      cancellation: 'বাতিলকরণ নীতি',
      about: 'FreshlyHub সম্পর্কে',
      rightsReserved: 'FreshlyHub গুয়াহাটি। সর্বস্বত্ব সংরক্ষিত।',
    },
  },
};

export function getTranslations(locale: Locale): TranslationDict {
  return TRANSLATIONS[locale] ?? TRANSLATIONS.en;
}
