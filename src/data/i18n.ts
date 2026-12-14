import { Category, Difficulty, Language, ThemeMode } from '../types/glife';

export interface Translations {
  appName: string;
  tagline: string;
  nav: {
    today: string;
    quests: string;
    store: string;
    stats: string;
    profile: string;
  };
  sidebar: {
    myLists: string;
    tags: string;
    allTags: string;
    smartToday: string;
    smartGrowth: string;
    smartYourDay: string;
    smartRewards: string;
    searchPlaceholder: string;
    clearFilters: string;
  };
  actions: {
    newQuest: string;
    newHabit: string;
    newReward: string;
    addItem: string;
    save: string;
    cancel: string;
    delete: string;
    edit: string;
    complete: string;
    undo: string;
    redeem: string;
    rest: string;
    startNewDay: string;
    logSetback: string;
    exportData: string;
    importData: string;
    resetData: string;
    confirm: string;
    close: string;
    addSubtask: string;
  };
  vitals: {
    level: string;
    xp: string;
    hp: string;
    energy: string;
    coins: string;
    streak: string;
    days: string;
    toNextLevel: string;
    dailyGoal: string;
    completedToday: string;
    restHint: string;
    energyLowWarning: string;
  };
  categories: Record<Category, string>;
  difficulties: Record<Difficulty, string>;
  rewardCategories: {
    treat: string;
    leisure: string;
    restoration: string;
    milestone: string;
  };
  today: {
    greeting: string;
    dailyHabits: string;
    activeQuests: string;
    recentMomentum: string;
    noHabitsYet: string;
    noHabitsSub: string;
    noQuestsYet: string;
    noQuestsSub: string;
    energyCost: string;
    energyGain: string;
    hpGain: string;
    subtasksProgress: string;
    allDoneToday: string;
    setbackAria: string;
    completeAria: string;
    undoAria: string;
    columnTodo: string;
    columnQuests: string;
    columnDone: string;
    quickAddHabitPlaceholder: string;
    quickAddQuestPlaceholder: string;
    noDoneToday: string;
  };
  questsPage: {
    title: string;
    subtitle: string;
    filterAll: string;
    filterHabits: string;
    filterQuests: string;
    statusActive: string;
    statusCompleted: string;
    statusAll: string;
    searchPlaceholder: string;
    allCategories: string;
    emptySearch: string;
    emptySearchSub: string;
    completedLabel: string;
    dueLabel: string;
    streakLabel: string;
  };
  store: {
    title: string;
    subtitle: string;
    yourBalance: string;
    redeemedTimes: string;
    notEnoughCoins: string;
    needMoreCoins: string;
    redemptionHistory: string;
    noRedemptionsYet: string;
    noRewardsMatch: string;
    filterAll: string;
  };
  stats: {
    title: string;
    subtitle: string;
    last7DaysXp: string;
    consistency14Days: string;
    categoryFocus: string;
    badgesTitle: string;
    badgesSubtitle: string;
    unlocked: string;
    inProgress: string;
    allBadges: string;
    totalXp: string;
    totalCompletions: string;
    bestStreak: string;
    coinsEarned: string;
    coinsSpent: string;
    completionRate: string;
    activityTimeline: string;
    noActivityYet: string;
    less: string;
    more: string;
    bonusReward: string;
  };
  profile: {
    title: string;
    subtitle: string;
    identitySection: string;
    displayName: string;
    bioLabel: string;
    bioPlaceholder: string;
    dailyGoalLabel: string;
    avatarLabel: string;
    languageSection: string;
    languageDesc: string;
    themeSection: string;
    themeDesc: string;
    vitalsSection: string;
    vitalsDesc: string;
    dataSection: string;
    dataDesc: string;
    offlineBadge: string;
    saveProfile: string;
    profileSaved: string;
    importSuccess: string;
    importError: string;
    resetConfirmTitle: string;
    resetConfirmBody: string;
    deleteConfirmTitle: string;
    deleteConfirmBody: string;
    uploadPhoto: string;
    customPhotoLabel: string;
    removeCustomPhoto: string;
    uploadPhotoError: string;
    uploadPhotoSuccess: string;
    startupSection: string;
    startupDesc: string;
    startupToggleLabel: string;
    startupOn: string;
    startupOff: string;
    startupDesktopNote: string;
    startupEnabledToast: string;
    startupDisabledToast: string;
    startupErrorToast: string;
  };
  orientation: {
    mobilePortraitTitle: string;
    mobilePortraitDesc: string;
    tabletLandscapeTitle: string;
    tabletLandscapeDesc: string;
  };
  weekdays: {
    en: string[];
    fa: string[];
  };
  themes: Record<ThemeMode, { name: string; desc: string }>;
  forms: {
    createHabit: string;
    editHabit: string;
    createQuest: string;
    editQuest: string;
    createReward: string;
    editReward: string;
    titleLabel: string;
    titlePlaceholderHabit: string;
    titlePlaceholderQuest: string;
    titlePlaceholderReward: string;
    notesLabel: string;
    notesPlaceholder: string;
    categoryLabel: string;
    difficultyLabel: string;
    xpLabel: string;
    coinsLabel: string;
    energyLabel: string;
    energyRestorative: string;
    hpGainLabel: string;
    costLabel: string;
    hpRestoreLabel: string;
    energyRestoreLabel: string;
    dueDateLabel: string;
    subtasksLabel: string;
    subtaskPlaceholder: string;
    errorTitleRequired: string;
    errorPositiveNumber: string;
  };
  ranks: string[];
  badges: Record<string, { title: string; desc: string }>;
  seedText: Record<string, string>;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appName: 'GLife',
    tagline: 'Turn daily habits and meaningful achievements into an exciting journey of growth.',
    nav: {
      today: 'Today',
      quests: 'Quests & Habits',
      store: 'Reward Store',
      stats: 'Badges & Stats',
      profile: 'Profile & Themes',
    },
    sidebar: {
      myLists: 'My Lists',
      tags: 'Tags',
      allTags: 'All Tags',
      smartToday: 'Today',
      smartGrowth: 'Growth',
      smartYourDay: 'Your Day',
      smartRewards: 'Rewards',
      searchPlaceholder: 'Search',
      clearFilters: 'Clear filter',
    },
    actions: {
      newQuest: 'New Quest',
      newHabit: 'New Habit',
      newReward: 'New Reward',
      addItem: 'Create',
      save: 'Save Changes',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      complete: 'Complete',
      undo: 'Undo',
      redeem: 'Redeem',
      rest: 'Take a Rest (+25 Energy, +10 HP)',
      startNewDay: 'Start Fresh Day',
      logSetback: 'Log Setback (-10 HP)',
      exportData: 'Export Local Backup',
      importData: 'Import Backup',
      resetData: 'Reset Progress',
      confirm: 'Confirm',
      close: 'Close',
      addSubtask: 'Add Step',
    },
    vitals: {
      level: 'Level',
      xp: 'XP',
      hp: 'HP',
      energy: 'Energy',
      coins: 'Coins',
      streak: 'Streak',
      days: 'days',
      toNextLevel: 'to next level',
      dailyGoal: 'Daily Goal',
      completedToday: 'completed today',
      restHint: 'Low energy? Rest or complete a restorative habit.',
      energyLowWarning: 'Energy is low — remember to pace yourself.',
    },
    categories: {
      focus: 'Focus',
      health: 'Health',
      learning: 'Learning',
      mindfulness: 'Mindfulness',
      craft: 'Craft',
    },
    difficulties: {
      easy: 'Easy',
      medium: 'Medium',
      hard: 'Hard',
      epic: 'Epic',
    },
    rewardCategories: {
      treat: 'Daily Treat',
      leisure: 'Leisure',
      restoration: 'Vitality Boost',
      milestone: 'Big Milestone',
    },
    today: {
      greeting: 'Welcome back',
      dailyHabits: 'Daily Habits',
      activeQuests: 'Active Quests',
      recentMomentum: 'Recent Momentum',
      noHabitsYet: 'No daily habits yet',
      noHabitsSub: 'Start with one small, repeatable habit to build steady XP every day.',
      noQuestsYet: 'All quests complete',
      noQuestsSub: 'Create a personal quest to turn your next meaningful goal into a milestone.',
      energyCost: 'Energy',
      energyGain: 'Energy',
      hpGain: 'HP',
      subtasksProgress: 'steps',
      allDoneToday: 'Daily goal reached — strong consistency today.',
      setbackAria: 'Log a missed setback for',
      completeAria: 'Complete',
      undoAria: 'Undo completion for',
      columnTodo: 'TO DO',
      columnQuests: 'QUESTS',
      columnDone: 'DONE TODAY',
      quickAddHabitPlaceholder: 'Add a daily habit...',
      quickAddQuestPlaceholder: 'Add a personal quest...',
      noDoneToday: 'Completed habits appear here.',
    },
    questsPage: {
      title: 'Quests & Habits',
      subtitle: 'Shape your recurring habits and multi-step personal quests.',
      filterAll: 'All',
      filterHabits: 'Daily Habits',
      filterQuests: 'Personal Quests',
      statusActive: 'Active',
      statusCompleted: 'Completed',
      statusAll: 'All Statuses',
      searchPlaceholder: 'Search habits or quests...',
      allCategories: 'All Categories',
      emptySearch: 'Nothing matches these filters',
      emptySearchSub: 'Try clearing your search or create a new habit or quest.',
      completedLabel: 'Completed',
      dueLabel: 'Target',
      streakLabel: 'streak',
    },
    store: {
      title: 'Reward Store',
      subtitle: 'Spend hard-earned Coins on meaningful real-life rewards and recovery.',
      yourBalance: 'Available Balance',
      redeemedTimes: 'redeemed',
      notEnoughCoins: 'Need more Coins',
      needMoreCoins: 'more needed',
      redemptionHistory: 'Recent Redemptions',
      noRedemptionsYet: 'No rewards redeemed yet. Complete habits and quests to earn Coins.',
      noRewardsMatch: 'No rewards in this category yet.',
      filterAll: 'All Rewards',
    },
    stats: {
      title: 'Badges & Statistics',
      subtitle: 'Review your consistency, XP trajectory, and unlocked milestones.',
      last7DaysXp: '7-Day XP Momentum',
      consistency14Days: '14-Day Activity Grid',
      categoryFocus: 'Effort by Category',
      badgesTitle: 'Milestone Badges',
      badgesSubtitle: 'Earn bonus XP and Coins as you reach key growth milestones.',
      unlocked: 'Unlocked',
      inProgress: 'In Progress',
      allBadges: 'All Badges',
      totalXp: 'Lifetime XP',
      totalCompletions: 'Completions',
      bestStreak: 'Best Streak',
      coinsEarned: 'Coins Earned',
      coinsSpent: 'Coins Spent',
      completionRate: 'Today Progress',
      activityTimeline: 'Activity Log',
      noActivityYet: 'Complete your first habit or quest to populate your log.',
      less: 'Less',
      more: 'More',
      bonusReward: 'Bonus',
    },
    profile: {
      title: 'Profile & Appearance',
      subtitle: 'Personalize your player card, language, visual theme, and local device storage.',
      identitySection: 'Player Identity',
      displayName: 'Display Name',
      bioLabel: 'Personal Motto',
      bioPlaceholder: 'Small steps every day build lasting mastery.',
      dailyGoalLabel: 'Daily Habit Goal',
      avatarLabel: 'Player Portrait',
      languageSection: 'Language & Direction',
      languageDesc: 'Switch instantly between English (LTR) and Persian (RTL).',
      themeSection: 'Visual Theme',
      themeDesc: 'Pick the surface style that fits your environment and screen.',
      vitalsSection: 'Daily Vitals & Reset',
      vitalsDesc: 'Recover energy after a mindful break or begin a fresh day.',
      dataSection: 'Local Device Storage',
      dataDesc: 'All progress stays strictly on this device. Works offline with no account required.',
      offlineBadge: 'Stored locally on this device · No account needed',
      saveProfile: 'Save Profile',
      profileSaved: 'Profile updated.',
      importSuccess: 'Backup imported successfully.',
      importError: 'Could not read backup file. Please choose a valid GLife JSON export.',
      resetConfirmTitle: 'Reset all GLife progress?',
      resetConfirmBody: 'This will restore default starter habits, quests, and reset your level, coins, and history on this device.',
      deleteConfirmTitle: 'Delete item?',
      deleteConfirmBody: 'This item will be permanently removed from your local list.',
      uploadPhoto: 'Upload Photo',
      customPhotoLabel: 'Custom Photo',
      removeCustomPhoto: 'Remove',
      uploadPhotoError: 'Please choose a valid image file (PNG, JPG, or WebP).',
      uploadPhotoSuccess: 'Custom portrait updated.',
      startupSection: 'Launch on Startup',
      startupDesc: 'Automatically open GLife whenever your computer starts up.',
      startupToggleLabel: 'Start GLife with system',
      startupOn: 'Enabled',
      startupOff: 'Disabled',
      startupDesktopNote: 'Applies directly to your OS startup settings in the GLife desktop app.',
      startupEnabledToast: 'Launch on startup enabled.',
      startupDisabledToast: 'Launch on startup disabled.',
      startupErrorToast: 'Could not update system startup setting.',
    },
    orientation: {
      mobilePortraitTitle: 'Please rotate to Portrait',
      mobilePortraitDesc: 'On mobile screens, GLife is designed for vertical portrait orientation.',
      tabletLandscapeTitle: 'Please rotate to Landscape',
      tabletLandscapeDesc: 'On tablet screens, GLife is designed for horizontal landscape orientation.',
    },
    weekdays: {
      en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      fa: ['شنبه', 'یک‌شنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه'],
    },
    themes: {
      light: {
        name: 'Light',
        desc: 'Crisp paper surfaces with calm daylight contrast.',
      },
      dark: {
        name: 'Dark',
        desc: 'Deep slate panels crafted for focused low-light work.',
      },
      amoled: {
        name: 'AMOLED',
        desc: 'True pitch-black canvas with razor-sharp contrast.',
      },
    },
    forms: {
      createHabit: 'Create Daily Habit',
      editHabit: 'Edit Daily Habit',
      createQuest: 'Create Personal Quest',
      editQuest: 'Edit Personal Quest',
      createReward: 'Create Custom Reward',
      editReward: 'Edit Reward',
      titleLabel: 'Title',
      titlePlaceholderHabit: 'e.g., 25-minute deep focus session',
      titlePlaceholderQuest: 'e.g., Finish reading Atomic Habits',
      titlePlaceholderReward: 'e.g., Artisan coffee & pastry break',
      notesLabel: 'Notes / Description',
      notesPlaceholder: 'Optional details or criteria for completion...',
      categoryLabel: 'Category',
      difficultyLabel: 'Difficulty',
      xpLabel: 'XP Reward',
      coinsLabel: 'Coin Reward',
      energyLabel: 'Energy Impact',
      energyRestorative: 'Restorative habit (restores Energy instead of spending it)',
      hpGainLabel: 'HP Recovery',
      costLabel: 'Coin Cost',
      hpRestoreLabel: 'HP Boost (optional)',
      energyRestoreLabel: 'Energy Boost (optional)',
      dueDateLabel: 'Target Date (optional)',
      subtasksLabel: 'Quest Steps (optional)',
      subtaskPlaceholder: 'Add a concrete milestone step...',
      errorTitleRequired: 'Please enter a title before saving.',
      errorPositiveNumber: 'Reward values and costs must be 0 or greater.',
    },
    ranks: [
      'Novice Seeker',
      'Steady Builder',
      'Focus Artisan',
      'Momentum Keeper',
      'Vitality Steward',
      'Craft Pathfinder',
      'Mastery Architect',
    ],
    badges: {
      first_step: { title: 'First Footstep', desc: 'Complete your first habit or quest.' },
      streak_3: { title: 'Three-Day Spark', desc: 'Maintain a 3-day consistency streak.' },
      streak_7: { title: 'Unbroken Week', desc: 'Reach a 7-day consistency streak.' },
      quest_hunter: { title: 'Quest Finisher', desc: 'Complete 3 personal quests.' },
      coin_vault: { title: 'Golden Reserve', desc: 'Earn 250 lifetime Coins.' },
      treat_yourself: { title: 'Mindful Reward', desc: 'Redeem your first reward from the store.' },
      level_3: { title: 'Rising Momentum', desc: 'Reach Player Level 3.' },
      custom_maker: { title: 'World Builder', desc: 'Create 2 custom habits, quests, or rewards.' },
      focus_5: { title: 'Deep Focus', desc: 'Log 5 Focus category completions.' },
      vitality_guard: { title: 'Balanced Vitality', desc: 'Keep your HP at 90 or higher.' },
    },
    seedText: {
      'habit.deep_work.title': '45-Minute Deep Work Block',
      'habit.deep_work.notes': 'Silence notifications and advance your top priority.',
      'habit.morning_walk.title': '20-Minute Brisk Walk',
      'habit.morning_walk.notes': 'Sunlight and movement to clear the mind.',
      'habit.reading.title': 'Read 15 Pages of Non-Fiction',
      'habit.reading.notes': 'Capture one key takeaway in your notebook.',
      'habit.mindful_breath.title': '10-Minute Mindful Reset',
      'habit.mindful_breath.notes': 'Slow breathing and screen-free stillness to recharge energy.',
      'habit.hydration.title': 'Drink 8 Glasses of Water',
      'habit.hydration.notes': 'Keep a glass nearby during work blocks.',
      'quest.portfolio.title': 'Ship Personal Knowledge Hub',
      'quest.portfolio.desc': 'Organize your notes, templates, and weekly review workflow into one clean system.',
      'quest.portfolio.st1': 'Define top 4 life areas',
      'quest.portfolio.st2': 'Archive cluttered old folders',
      'quest.portfolio.st3': 'Run first Sunday review',
      'quest.book.title': 'Complete a Full Skill Sprint',
      'quest.book.desc': 'Finish a structured mini-project to turn theory into practical skill.',
      'quest.book.st1': 'Outline scope and deliverables',
      'quest.book.st2': 'Complete core build milestone',
      'quest.book.st3': 'Document lessons learned',
      'quest.sleep.title': 'Reset Evening Wind-Down Routine',
      'quest.sleep.desc': 'Three calm evenings in a row without screens 30 minutes before bed.',
      'quest.sleep.st1': 'Set evening wind-down reminder',
      'quest.sleep.st2': 'Prepare tomorrow’s top 3 priorities',
      'reward.coffee.title': 'Specialty Coffee & Quiet Hour',
      'reward.coffee.desc': 'Enjoy your favorite café drink completely guilt-free.',
      'reward.gaming.title': '60 Minutes of Leisure Gaming',
      'reward.gaming.desc': 'Unwind with a full uninterrupted session.',
      'reward.tonic.title': 'Restorative Nap & Stretch',
      'reward.tonic.desc': 'Step away, stretch, and restore your daily HP and Energy.',
      'reward.book.title': 'Buy a New Paperback Book',
      'reward.book.desc': 'Pick the next title from your reading wishlist.',
      'reward.cinema.title': 'Evening Cinema or Film Night',
      'reward.cinema.desc': 'Celebrate a week of steady progress with a great film.',
    },
  },
  fa: {
    appName: 'GLife',
    tagline: 'عادت‌های روزانه و دستاوردهای واقعی‌ات را به یک مسیر جذاب برای پیشرفت تبدیل کن.',
    nav: {
      today: 'امروز',
      quests: 'مأموریت و عادت‌ها',
      store: 'فروشگاه جوایز',
      stats: 'آمار و نشان‌ها',
      profile: 'پروفایل و تم',
    },
    sidebar: {
      myLists: 'لیست‌های من',
      tags: 'برچسب‌ها',
      allTags: 'همه برچسب‌ها',
      smartToday: 'امروز',
      smartGrowth: 'مسیر رشد',
      smartYourDay: 'تداوم روز',
      smartRewards: 'جوایز',
      searchPlaceholder: 'جستجو',
      clearFilters: 'پاک کردن فیلتر',
    },
    actions: {
      newQuest: 'مأموریت جدید',
      newHabit: 'عادت جدید',
      newReward: 'جایزه جدید',
      addItem: 'ساختن',
      save: 'ذخیره تغییرات',
      cancel: 'انصراف',
      delete: 'حذف',
      edit: 'ویرایش',
      complete: 'انجام شد',
      undo: 'بازگردانی',
      redeem: 'دریافت جایزه',
      rest: 'استراحت کوتاه (+۲۵ انرژی، +۱۰ HP)',
      startNewDay: 'شروع روز تازه',
      logSetback: 'ثبت لغزش (-۱۰ HP)',
      exportData: 'خروجی پشتیبان محلی',
      importData: 'ورودی پشتیبان',
      resetData: 'بازنشانی پیشرفت',
      confirm: 'تأیید',
      close: 'بستن',
      addSubtask: 'افزودن مرحله',
    },
    vitals: {
      level: 'سطح',
      xp: 'XP',
      hp: 'سلامت (HP)',
      energy: 'انرژی روزانه',
      coins: 'سکه',
      streak: 'زنجیره',
      days: 'روز',
      toNextLevel: 'تا سطح بعدی',
      dailyGoal: 'هدف روزانه',
      completedToday: 'تکمیل‌شده امروز',
      restHint: 'انرژی کم است؟ کمی استراحت کن یا یک عادت آرامش‌بخش انجام بده.',
      energyLowWarning: 'انرژی روزانه‌ات پایین است — مراقب تعادل خودت باش.',
    },
    categories: {
      focus: 'تمرکز',
      health: 'سلامتی',
      learning: 'یادگیری',
      mindfulness: 'آرامش ذهن',
      craft: 'مهارت و خلق',
    },
    difficulties: {
      easy: 'آسان',
      medium: 'متوسط',
      hard: 'چالشی',
      epic: 'حماسی',
    },
    rewardCategories: {
      treat: 'پاداش روزانه',
      leisure: 'تفریح و سرگرمی',
      restoration: 'بازیابی انرژی',
      milestone: 'جایزه بزرگ',
    },
    today: {
      greeting: 'خوش برگشتی',
      dailyHabits: 'عادت‌های روزانه',
      activeQuests: 'مأموریت‌های فعال',
      recentMomentum: 'فعالیت‌های اخیر',
      noHabitsYet: 'هنوز عادت روزانه‌ای نداری',
      noHabitsSub: 'با یک عادت ساده و قابل تکرار شروع کن تا هر روز XP بگیری.',
      noQuestsYet: 'همه مأموریت‌ها انجام شدند',
      noQuestsSub: 'یک مأموریت شخصی بساز تا هدف بعدی‌ات را به یک دستاورد تبدیل کنی.',
      energyCost: 'انرژی',
      energyGain: 'انرژی',
      hpGain: 'HP',
      subtasksProgress: 'مرحله',
      allDoneToday: 'هدف روزانه تکمیل شد — تداوم عالی در امروز!',
      setbackAria: 'ثبت لغزش برای',
      completeAria: 'تکمیل',
      undoAria: 'لغو تکمیل',
      columnTodo: 'برای انجام',
      columnQuests: 'مأموریت‌ها',
      columnDone: 'انجام‌شده امروز',
      quickAddHabitPlaceholder: 'افزودن عادت روزانه...',
      quickAddQuestPlaceholder: 'افزودن مأموریت جدید...',
      noDoneToday: 'عادت‌های تکمیل‌شده امروز اینجا نمایش داده می‌شوند.',
    },
    questsPage: {
      title: 'مأموریت‌ها و عادت‌ها',
      subtitle: 'عادت‌های روزانه و مأموریت‌های شخصی چندمرحله‌ای خودت را مدیریت کن.',
      filterAll: 'همه',
      filterHabits: 'عادت‌های روزانه',
      filterQuests: 'مأموریت‌های شخصی',
      statusActive: 'فعال',
      statusCompleted: 'تکمیل‌شده',
      statusAll: 'همه وضعیت‌ها',
      searchPlaceholder: 'جستجو در عادت‌ها و مأموریت‌ها...',
      allCategories: 'همه دسته‌ها',
      emptySearch: 'موردی با این فیلتر پیدا نشد',
      emptySearchSub: 'فیلترها را پاک کن یا یک عادت یا مأموریت جدید بساز.',
      completedLabel: 'تکمیل شد',
      dueLabel: 'تاریخ هدف',
      streakLabel: 'زنجیره',
    },
    store: {
      title: 'فروشگاه جوایز',
      subtitle: 'سکه‌هایی که با تلاش به دست آوردی را صرف جوایز واقعی و استراحت کن.',
      yourBalance: 'موجودی سکه',
      redeemedTimes: 'بار دریافت‌شده',
      notEnoughCoins: 'سکه کافی نیست',
      needMoreCoins: 'سکه دیگر لازم است',
      redemptionHistory: 'تاریخچه جوایز دریافت‌شده',
      noRedemptionsYet: 'هنوز جایزه‌ای دریافت نکرده‌ای. با تکمیل عادت‌ها و مأموریت‌ها سکه جمع کن.',
      noRewardsMatch: 'در این دسته هنوز جایزه‌ای ثبت نشده است.',
      filterAll: 'همه جوایز',
    },
    stats: {
      title: 'آمار و نشان‌ها',
      subtitle: 'روند پیشرفت، تداوم روزانه و نشان‌های کسب‌شده را بررسی کن.',
      last7DaysXp: 'روند XP در ۷ روز گذشته',
      consistency14Days: 'جدول تداوم ۱۴ روزه',
      categoryFocus: 'توزیع تلاش بر اساس دسته',
      badgesTitle: 'نشان‌ها و دستاوردها',
      badgesSubtitle: 'با رسیدن به نقاط عطف مهم، نشان‌ها و جوایز ویژه باز کن.',
      unlocked: 'باز شده',
      inProgress: 'در مسیر',
      allBadges: 'همه نشان‌ها',
      totalXp: 'کل XP کسب‌شده',
      totalCompletions: 'تعداد دستاوردها',
      bestStreak: 'بهترین زنجیره',
      coinsEarned: 'کل سکه کسب‌شده',
      coinsSpent: 'سکه خرج‌شده',
      completionRate: 'پیشرفت امروز',
      activityTimeline: 'گزارش فعالیت‌ها',
      noActivityYet: 'اولین عادت یا مأموریت را انجام بده تا گزارش تو شکل بگیرد.',
      less: 'کمتر',
      more: 'بیشتر',
      bonusReward: 'پاداش',
    },
    profile: {
      title: 'پروفایل و ظاهر برنامه',
      subtitle: 'هویت بازیکن، زبان، تم بصری و پشتیبان‌گیری محلی دستگاه را تنظیم کن.',
      identitySection: 'مشخصات بازیکن',
      displayName: 'نام نمایشی',
      bioLabel: 'شعار یا هدف شخصی',
      bioPlaceholder: 'هر قدم کوچک روزانه، پایه یک پیشرفت ماندگار است.',
      dailyGoalLabel: 'هدف تعداد عادت روزانه',
      avatarLabel: 'تصویر بازیکن',
      languageSection: 'زبان و جهت رابط کاربری',
      languageDesc: 'تغییر فوری بین فارسی (راست‌به‌چپ) و انگلیسی (چپ‌به‌راست).',
      themeSection: 'تم و طراحی بصری',
      themeDesc: 'سبک ظاهری مناسب محیط و صفحه‌نمایش خودت را انتخاب کن.',
      vitalsSection: 'مدیریت انرژی و روز جدید',
      vitalsDesc: 'پس از استراحت، انرژی و سلامت را بازیابی کن یا روز تازه‌ای را شروع کن.',
      dataSection: 'ذخیره‌سازی محلی دستگاه',
      dataDesc: 'تمام اطلاعات فقط روی دستگاه خودت ذخیره می‌شود و کاملاً آفلاین و بدون نیاز به حساب کاربری کار می‌کند.',
      offlineBadge: 'ذخیره محلی روی دستگاه · کاملاً آفلاین و بدون حساب کاربری',
      saveProfile: 'ذخیره پروفایل',
      profileSaved: 'پروفایل ذخیره شد.',
      importSuccess: 'فایل پشتیبان با موفقیت بارگذاری شد.',
      importError: 'فایل معتبر نیست. لطفاً یک فایل پشتیبان JSON از GLife انتخاب کن.',
      resetConfirmTitle: 'بازنشانی کل پیشرفت GLife؟',
      resetConfirmBody: 'این کار تمام عادت‌ها، مأموریت‌ها، سطح، سکه‌ها و تاریخچه روی این دستگاه را به حالت اولیه برمی‌گرداند.',
      deleteConfirmTitle: 'حذف مورد؟',
      deleteConfirmBody: 'این مورد برای همیشه از فهرست محلی تو حذف خواهد شد.',
      uploadPhoto: 'افزودن عکس',
      customPhotoLabel: 'عکس دلخواه',
      removeCustomPhoto: 'حذف عکس',
      uploadPhotoError: 'لطفاً یک فایل تصویر معتبر (PNG، JPG یا WebP) انتخاب کن.',
      uploadPhotoSuccess: 'تصویر پروفایل اختصاصی ذخیره شد.',
      startupSection: 'اجرا هنگام روشن شدن سیستم',
      startupDesc: 'با هر بار روشن شدن کامپیوتر، GLife به‌صورت خودکار اجرا شود.',
      startupToggleLabel: 'اجرای خودکار با روشن شدن کامپیوتر',
      startupOn: 'فعال',
      startupOff: 'خاموش',
      startupDesktopNote: 'این تنظیم در نسخه دسکتاپ GLife مستقیماً روی سیستم‌عامل اعمال می‌شود.',
      startupEnabledToast: 'اجرای خودکار هنگام روشن شدن سیستم فعال شد.',
      startupDisabledToast: 'اجرای خودکار هنگام روشن شدن سیستم خاموش شد.',
      startupErrorToast: 'تغییر تنظیم اجرای خودکار سیستم با خطا مواجه شد.',
    },
    orientation: {
      mobilePortraitTitle: 'گوشی را به حالت عمودی بچرخان',
      mobilePortraitDesc: 'در ابعاد موبایل، GLife فقط در حالت عمودی (Portrait) نمایش داده می‌شود.',
      tabletLandscapeTitle: 'تبلت را به حالت افقی بچرخان',
      tabletLandscapeDesc: 'در ابعاد تبلت، GLife فقط در حالت افقی (Landscape) نمایش داده می‌شود.',
    },
    weekdays: {
      en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      fa: ['شنبه', 'یک‌شنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه'],
    },
    themes: {
      light: {
        name: 'روشن (Light)',
        desc: 'سطوح شفاف و خوانا با کنتراست ملایم برای روز.',
      },
      dark: {
        name: 'تاریک (Dark)',
        desc: 'پالت تیره و متعادل برای تمرکز بیشتر در نور کم.',
      },
      amoled: {
        name: 'AMOLED',
        desc: 'پس‌زمینه مشکی مطلق با خطوط دقیق و مصرف کمتر نمایشگر.',
      },
    },
    forms: {
      createHabit: 'ساخت عادت روزانه',
      editHabit: 'ویرایش عادت روزانه',
      createQuest: 'ساخت مأموریت شخصی',
      editQuest: 'ویرایش مأموریت شخصی',
      createReward: 'ساخت جایزه جدید',
      editReward: 'ویرایش جایزه',
      titleLabel: 'عنوان',
      titlePlaceholderHabit: 'مثلاً: ۲۵ دقیقه تمرکز عمیق بدون موبایل',
      titlePlaceholderQuest: 'مثلاً: تمام کردن کتاب عادت‌های اتمی',
      titlePlaceholderReward: 'مثلاً: یک فنجان قهوه تخصصی و استراحت',
      notesLabel: 'توضیحات',
      notesPlaceholder: 'جزئیات یا معیار انجام این مورد...',
      categoryLabel: 'دسته‌بندی',
      difficultyLabel: 'سطح دشواری',
      xpLabel: 'پاداش XP',
      coinsLabel: 'پاداش سکه',
      energyLabel: 'تأثیر بر انرژی',
      energyRestorative: 'عادت بازیابی‌کننده (به جای مصرف انرژی، انرژی اضافه می‌کند)',
      hpGainLabel: 'بازیابی HP',
      costLabel: 'قیمت به سکه',
      hpRestoreLabel: 'افزایش HP (اختیاری)',
      energyRestoreLabel: 'افزایش انرژی (اختیاری)',
      dueDateLabel: 'تاریخ هدف (اختیاری)',
      subtasksLabel: 'مراحل مأموریت (اختیاری)',
      subtaskPlaceholder: 'یک مرحله مشخص اضافه کن...',
      errorTitleRequired: 'لطفاً قبل از ذخیره، عنوان را وارد کن.',
      errorPositiveNumber: 'مقادیر پاداش و قیمت باید صفر یا بزرگ‌تر باشند.',
    },
    ranks: [
      'رهجوی تازه‌کار',
      'سازنده پیوسته',
      'استاد تمرکز',
      'نگهبان تداوم',
      'حامی تعادل',
      'پیشگام مهارت',
      'معمار تسلط',
    ],
    badges: {
      first_step: { title: 'نخستین گام', desc: 'اولین عادت یا مأموریت خودت را تکمیل کن.' },
      streak_3: { title: 'جرقه سه‌روزه', desc: 'زنجیره ۳ روز تداوم پیاپی بساز.' },
      streak_7: { title: 'هفته شکست‌ناپذیر', desc: 'به زنجیره ۷ روز تداوم برس.' },
      quest_hunter: { title: 'فاتح مأموریت‌ها', desc: '۳ مأموریت شخصی را کامل کن.' },
      coin_vault: { title: 'خزانه طلایی', desc: 'در مجموع ۲۵۰ سکه کسب کن.' },
      treat_yourself: { title: 'پاداش آگاهانه', desc: 'اولین جایزه را از فروشگاه دریافت کن.' },
      level_3: { title: 'اوج‌گیری', desc: 'به سطح ۳ بازیکن برس.' },
      custom_maker: { title: 'طراح مسیر', desc: '۲ عادت، مأموریت یا جایزه اختصاصی بساز.' },
      focus_5: { title: 'تمرکز عمیق', desc: '۵ فعالیت در دسته تمرکز ثبت کن.' },
      vitality_guard: { title: 'تعادل و سلامت', desc: 'سطح HP خودت را روی ۹۰ یا بالاتر نگه دار.' },
    },
    seedText: {
      'habit.deep_work.title': '۴۵ دقیقه تمرکز عمیق',
      'habit.deep_work.notes': 'اعلان‌ها را خاموش کن و مهم‌ترین کار امروز را جلو ببر.',
      'habit.morning_walk.title': '۲۰ دقیقه پیاده‌روی سریع',
      'habit.morning_walk.notes': 'نور طبیعی و تحرک برای شفافیت ذهن.',
      'habit.reading.title': 'مطالعه ۱۵ صفحه کتاب',
      'habit.reading.notes': 'یک نکته کلیدی در دفترچه یادداشت کن.',
      'habit.mindful_breath.title': '۱۰ دقیقه تنفس و آرامش ذهن',
      'habit.mindful_breath.notes': 'استراحت کوتاه بدون صفحه‌نمایش برای بازیابی انرژی.',
      'habit.hydration.title': 'نوشیدن ۸ لیوان آب',
      'habit.hydration.notes': 'در طول روز کنار میز کار یک لیوان آب داشته باش.',
      'quest.portfolio.title': 'ساخت سامانه یادداشت و برنامه‌ریزی شخصی',
      'quest.portfolio.desc': 'یادداشت‌ها، قالب‌ها و مرور هفتگی خودت را در یک ساختار تمیز مرتب کن.',
      'quest.portfolio.st1': 'تعیین ۴ حوزه اصلی زندگی',
      'quest.portfolio.st2': 'بایگانی پوشه‌های قدیمی و شلوغ',
      'quest.portfolio.st3': 'انجام اولین مرور پایان هفته',
      'quest.book.title': 'تکمیل یک پروژه یادگیری عملی',
      'quest.book.desc': 'یک مینی‌پروژه هدفمند را تمام کن تا دانش تئوری به مهارت واقعی تبدیل شود.',
      'quest.book.st1': 'مشخص کردن محدوده و خروجی‌ها',
      'quest.book.st2': 'تکمیل بخش اصلی پروژه',
      'quest.book.st3': 'ثبت نکات و تجربه‌های کلیدی',
      'quest.sleep.title': 'تنظیم روتین آرامش شبانه',
      'quest.sleep.desc': 'سه شب پیاپی بدون موبایل در ۳۰ دقیقه پایانی پیش از خواب.',
      'quest.sleep.st1': 'تنظیم یادآور استراحت شبانه',
      'quest.sleep.st2': 'نوشتن ۳ اولویت مهم فردا',
      'reward.coffee.title': 'قهوه تخصصی و یک ساعت استراحت',
      'reward.coffee.desc': 'با خیال راحت از نوشیدنی مورد علاقه‌ات لذت ببر.',
      'reward.gaming.title': '۶۰ دقیقه بازی و سرگرمی آزاد',
      'reward.gaming.desc': 'یک وقت استراحت کامل بدون دغدغه.',
      'reward.tonic.title': 'چرت کوتاه و حرکات کششی',
      'reward.tonic.desc': 'کمی فاصله بگیر و انرژی و HP روزانه را بازیابی کن.',
      'reward.book.title': 'خرید یک کتاب جدید',
      'reward.book.desc': 'عنوان بعدی از فهرست مطالعه را برای خودت تهیه کن.',
      'reward.cinema.title': 'تماشای یک فیلم عالی در شب',
      'reward.cinema.desc': 'یک هفته تداوم را با یک شب سینمایی جشن بگیر.',
    },
  },
};

export function localizeSeedText(
  lang: Language,
  fallback: string,
  seedKey?: string
): string {
  if (!seedKey) return fallback;
  return TRANSLATIONS[lang].seedText[seedKey] ?? fallback;
}

export function formatNumber(n: number, lang: Language): string {
  return new Intl.NumberFormat(lang === 'fa' ? 'fa-IR' : 'en-US').format(n);
}

export function formatShortDate(isoDate: string, lang: Language): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  return new Intl.DateTimeFormat(lang === 'fa' ? 'fa-IR' : 'en-US', {
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export function formatWeekdayShort(isoDate: string, lang: Language): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  return new Intl.DateTimeFormat(lang === 'fa' ? 'fa-IR' : 'en-US', {
    weekday: 'short',
  }).format(date);
}

export function formatDays(count: number, lang: Language): string {
  const num = formatNumber(count, lang);
  if (lang === 'fa') return `${num} روز`;
  return `${num} ${count === 1 ? 'day' : 'days'}`;
}

