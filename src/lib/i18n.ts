import type { ApiErrorKind, Language } from '../types';

export interface Translations {
  appName: string;
  subtitle: string;
  switchToLight: string;
  switchToDark: string;
  light: string;
  dark: string;
  langToggleAria: string;
  singleMode: string;
  batchMode: string;
  categoriesLabel: string;
  categories: {
    pets: string;
    birds: string;
    ocean: string;
    other: string;
  };
  upload: {
    dropActive: string;
    dropPrompt: string;
    or: string;
    browse: string;
    takePhoto: string;
    formatsHint: string;
    maxSizeHint: string;
    pasteHint: string;
    dropToReplace: string;
    editImage: string;
    remove: string;
    invalidFormat: (name: string) => string;
    emptyFile: string;
    tooLarge: (name: string, size: string) => string;
    batchLimitReached: (max: number) => string;
    uploadAria: string;
  };
  question: {
    label: string;
    optional: string;
    placeholder: string;
    suggestions: [string, string];
    suggestionsAria: string;
    analyze: string;
    analyzing: string;
    micStart: string;
    micStop: string;
    micListening: string;
    micErrorPermission: string;
    micErrorGeneric: string;
  };
  result: {
    emptyTitle: string;
    emptyBody: string;
    analyzingTitle: string;
    analyzingSubtitle: string;
    resultLabel: string;
    questionLabel: string;
    copy: string;
    copied: string;
    readAloud: string;
    stopReading: string;
    analyzeAnother: string;
    retry: string;
  };
  errors: Record<
    ApiErrorKind,
    {
      title: (statusLabel?: string) => string;
      message: (statusLabel?: string) => string;
    }
  >;
  camera: {
    title: string;
    subtitle: string;
    switchCamera: string;
    capture: string;
    retake: string;
    usePhoto: string;
    close: string;
    permissionDenied: string;
    notSupported: string;
    genericError: string;
    starting: string;
  };
  editor: {
    title: string;
    rotateLeft: string;
    rotateRight: string;
    aspectRatio: string;
    original: string;
    reset: string;
    cancel: string;
    apply: string;
    applying: string;
    dragHint: string;
    saveError: string;
  };
  batch: {
    addImages: string;
    dropHint: (remaining: number, max: number) => string;
    limitNote: (count: number, max: number) => string;
    analyzeAll: string;
    stop: string;
    clearQueue: string;
    retryFailed: string;
    retryOne: string;
    progressLabel: (done: number, total: number) => string;
    emptyTitle: string;
    emptySubtitle: string;
    status: {
      queued: string;
      analyzing: string;
      success: string;
      error: string;
    };
    editTooltip: string;
    removeTooltip: string;
  };
  stats: {
    heading: string;
    total: string;
    success: string;
    failed: string;
    avgTime: string;
    reset: string;
    resetConfirm: string;
    cancel: string;
  };
  howItWorks: {
    heading: string;
    steps: [
      { title: string; description: string },
      { title: string; description: string },
      { title: string; description: string },
    ];
  };
  gallery: {
    heading: string;
    searchPlaceholder: string;
    clearSearch: string;
    exportCsv: string;
    clearAll: string;
    confirmClear: string;
    cancel: string;
    emptyTitle: string;
    emptySubtitle: string;
    noMatches: string;
    noQuestion: string;
    deleteItem: string;
    readAloud: string;
    stopReading: string;
    questionPrefix: string;
    storageWarning: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appName: 'Animal Image Sorter',
    subtitle: 'Upload a photo and find out which category it belongs to',
    switchToLight: 'Switch to light mode',
    switchToDark: 'Switch to dark mode',
    light: 'Light',
    dark: 'Dark',
    langToggleAria: 'Select language',
    singleMode: 'Single',
    batchMode: 'Batch (up to 5)',
    categoriesLabel: 'Categories',
    categories: {
      pets: 'Pets',
      birds: 'Birds',
      ocean: 'Ocean Animals',
      other: 'Other',
    },
    upload: {
      dropActive: 'Drop your image here',
      dropPrompt: 'Drop an animal photo here',
      or: 'or',
      browse: 'click to browse',
      takePhoto: 'Take photo',
      formatsHint: 'JPG, PNG, or WEBP',
      maxSizeHint: 'Max 10 MB',
      pasteHint: 'Paste with Ctrl+V',
      dropToReplace: 'Drop to replace image',
      editImage: 'Crop & Rotate',
      remove: 'Remove',
      invalidFormat: (name) =>
        `"${name || 'This file'}" is not a supported format. Please choose a JPG, PNG, or WEBP image.`,
      emptyFile:
        'The selected file appears to be empty. Please choose a valid image.',
      tooLarge: (name, size) =>
        `"${name || 'This image'}" is ${size}, which exceeds the 10 MB limit. Please upload a smaller image.`,
      batchLimitReached: (max) =>
        `You can queue up to ${max} images at a time. Remove one to add another.`,
      uploadAria:
        'Upload a photo by dropping it here, clicking to browse, or pasting from clipboard',
    },
    question: {
      label: 'Ask a question',
      optional: '(optional)',
      placeholder: 'Is image mein kya hai?',
      suggestions: ['Yeh kaunsi category hai?', 'Confidence kitni hai?'],
      suggestionsAria: 'Quick question suggestions',
      analyze: 'Analyze',
      analyzing: 'Analyzing...',
      micStart: 'Ask by voice',
      micStop: 'Stop listening',
      micListening: 'Listening... speak your question',
      micErrorPermission:
        'Microphone permission was denied. Allow mic access in your browser settings.',
      micErrorGeneric: 'Could not capture voice input. Please try again.',
    },
    result: {
      emptyTitle: 'Ready when you are',
      emptyBody:
        'Upload an animal photo on the left, add an optional question, and click Analyze to receive the classification result here.',
      analyzingTitle: 'Analyzing...',
      analyzingSubtitle:
        'Sending your image to the classifier. This can take a few seconds.',
      resultLabel: 'Result',
      questionLabel: 'Question:',
      copy: 'Copy',
      copied: 'Copied',
      readAloud: 'Read aloud',
      stopReading: 'Stop',
      analyzeAnother: 'Analyze another',
      retry: 'Retry',
    },
    errors: {
      network: {
        title: () => 'Network or CORS error',
        message: () =>
          'Could not reach the classification service. Check your internet connection or verify that the server allows requests from this origin (CORS).',
      },
      timeout: {
        title: () => 'Request timed out',
        message: () =>
          'The server took longer than 60 seconds to respond. Your image is still selected — please try again.',
      },
      http: {
        title: (statusLabel) =>
          `Unexpected server status (${statusLabel ?? 'Error'})`,
        message: (statusLabel) =>
          `The server responded with HTTP ${statusLabel ?? 'error'} instead of HTTP 200. Please try again in a moment.`,
      },
      invalid_json: {
        title: () => 'Invalid JSON response',
        message: () =>
          'The server returned HTTP 200, but the response body was not valid JSON.',
      },
      missing_answer: {
        title: () => 'Missing "answer" field',
        message: () =>
          'The server returned valid JSON, but it did not include a non-empty "answer" string.',
      },
    },
    camera: {
      title: 'Take a photo',
      subtitle: 'Point your camera at an animal and capture a clear photo.',
      switchCamera: 'Switch camera',
      capture: 'Capture',
      retake: 'Retake',
      usePhoto: 'Use photo',
      close: 'Close camera',
      permissionDenied:
        'Camera access was denied. Please allow camera permissions in your browser and try again.',
      notSupported:
        'Camera capture is not supported in this browser or context.',
      genericError: 'Could not start the camera. Please try again.',
      starting: 'Starting camera...',
    },
    editor: {
      title: 'Crop & rotate image',
      rotateLeft: 'Rotate left',
      rotateRight: 'Rotate right',
      aspectRatio: 'Aspect ratio',
      original: 'Free',
      reset: 'Reset',
      cancel: 'Cancel',
      apply: 'Apply changes',
      applying: 'Applying...',
      dragHint: 'Drag the box or corners to adjust the crop.',
      saveError: 'Could not save the edited image. Please try again.',
    },
    batch: {
      addImages: 'Add images',
      dropHint: (remaining, max) =>
        `Drop, browse, paste, or snap up to ${max} photos (${remaining} slot${remaining === 1 ? '' : 's'} left).`,
      limitNote: (count, max) => `${count} / ${max} images`,
      analyzeAll: 'Analyze batch',
      stop: 'Stop',
      clearQueue: 'Clear queue',
      retryFailed: 'Retry failed',
      retryOne: 'Retry',
      progressLabel: (done, total) => `${done} of ${total} processed`,
      emptyTitle: 'No images queued yet',
      emptySubtitle:
        'Add up to 5 photos. They will be sent one at a time using your question below.',
      status: {
        queued: 'Queued',
        analyzing: 'Analyzing...',
        success: 'Done',
        error: 'Failed',
      },
      editTooltip: 'Crop & rotate',
      removeTooltip: 'Remove from batch',
    },
    stats: {
      heading: 'Session & saved stats',
      total: 'Total analyses',
      success: 'Successful',
      failed: 'Failed',
      avgTime: 'Avg response time',
      reset: 'Reset stats',
      resetConfirm: 'Confirm reset',
      cancel: 'Cancel',
    },
    howItWorks: {
      heading: 'How it works',
      steps: [
        {
          title: 'Upload',
          description:
            'Drop, browse, paste, or snap a JPG, PNG, or WEBP photo up to 10 MB.',
        },
        {
          title: 'Analyze',
          description:
            'Crop if needed, add an optional question, and run single or batch analysis.',
        },
        {
          title: 'Get answer',
          description:
            'Read or listen to the answer, save it in your gallery, or export CSV.',
        },
      ],
    },
    gallery: {
      heading: 'Saved Gallery',
      searchPlaceholder: 'Search answers, questions, or file names...',
      clearSearch: 'Clear search',
      exportCsv: 'Export CSV',
      clearAll: 'Clear all',
      confirmClear: 'Confirm clear',
      cancel: 'Cancel',
      emptyTitle: 'No saved analyses yet',
      emptySubtitle:
        'Completed results are saved here with small thumbnails in your browser.',
      noMatches: 'No gallery items match your search.',
      noQuestion: 'No question asked',
      deleteItem: 'Delete item',
      readAloud: 'Read aloud',
      stopReading: 'Stop reading',
      questionPrefix: 'Q:',
      storageWarning:
        'Browser storage is nearly full. Oldest thumbnails may be trimmed automatically.',
    },
  },
  ur: {
    appName: 'Animal Image Sorter',
    subtitle: 'Tasveer upload karein aur jaanein yeh kis category mein aati hai',
    switchToLight: 'Light mode par jayein',
    switchToDark: 'Dark mode par jayein',
    light: 'Light',
    dark: 'Dark',
    langToggleAria: 'Zabaan chunein',
    singleMode: 'Ek Tasveer',
    batchMode: 'Batch (5 tak)',
    categoriesLabel: 'Categories',
    categories: {
      pets: 'Pets',
      birds: 'Parinde',
      ocean: 'Samundari Janwar',
      other: 'Other',
    },
    upload: {
      dropActive: 'Apni tasveer yahan chhorein',
      dropPrompt: 'Janwar ki tasveer yahan drop karein',
      or: 'ya',
      browse: 'file chunein',
      takePhoto: 'Camera se lein',
      formatsHint: 'JPG, PNG, ya WEBP',
      maxSizeHint: 'Zyada se zyada 10 MB',
      pasteHint: 'Ctrl+V se paste karein',
      dropToReplace: 'Tasveer badalne ke liye chhorein',
      editImage: 'Crop & Rotate',
      remove: 'Hataein',
      invalidFormat: (name) =>
        `"${name || 'Yeh file'}" support nahi hoti. Meharbani kar ke JPG, PNG, ya WEBP tasveer chunein.`,
      emptyFile:
        'Yeh file khaali lag rahi hai. Meharbani kar ke sahi tasveer chunein.',
      tooLarge: (name, size) =>
        `"${name || 'Yeh tasveer'}" ka size ${size} hai, jo 10 MB se zyada hai. Chhoti tasveer upload karein.`,
      batchLimitReached: (max) =>
        `Aap ek waqt mein zyada se zyada ${max} tasveerein rakh sakte hain. Nayi add karne ke liye pehle koi hataein.`,
      uploadAria:
        'Tasveer yahan drop karein, click kar ke chunein, ya clipboard se paste karein',
    },
    question: {
      label: 'Sawaal poochein',
      optional: '(optional)',
      placeholder: 'Is image mein kya hai?',
      suggestions: ['Yeh kaunsi category hai?', 'Confidence kitni hai?'],
      suggestionsAria: 'Jaldi sawaal ke mashware',
      analyze: 'Analyze karein',
      analyzing: 'Check ho raha hai...',
      micStart: 'Bol kar sawaal poochein',
      micStop: 'Sunna band karein',
      micListening: 'Sun raha hoon... apna sawaal bolein',
      micErrorPermission:
        'Microphone ki ijazat nahi mili. Browser settings mein mic allow karein.',
      micErrorGeneric: 'Awaaz capture nahi ho saki. Dobara koshish karein.',
    },
    result: {
      emptyTitle: 'Hum tayyar hain',
      emptyBody:
        'Baein taraf janwar ki tasveer upload karein, chaahein to sawaal likhein, aur nateeja dekhne ke liye Analyze dabayein.',
      analyzingTitle: 'Analyze ho raha hai...',
      analyzingSubtitle:
        'Tasveer classifier ko bheji ja rahi hai. Chand second lag sakte hain.',
      resultLabel: 'Nateeja',
      questionLabel: 'Sawaal:',
      copy: 'Copy',
      copied: 'Copy ho gaya',
      readAloud: 'Parh kar sunaein',
      stopReading: 'Rokein',
      analyzeAnother: 'Dusri tasveer',
      retry: 'Dobara koshish',
    },
    errors: {
      network: {
        title: () => 'Network ya CORS masla',
        message: () =>
          'Server se rabta nahi ho saka. Apna internet check karein ya tasdeeq karein ke server CORS request allow karta hai.',
      },
      timeout: {
        title: () => 'Waqt khatam ho gaya',
        message: () =>
          'Server ne 60 second se zyada waqt liya. Aapki tasveer mehfooz hai — dobara koshish karein.',
      },
      http: {
        title: (statusLabel) =>
          `Server ka ghalat status (${statusLabel ?? 'Error'})`,
        message: (statusLabel) =>
          `Server ne HTTP 200 ke bajaye HTTP ${statusLabel ?? 'error'} bheja. Thori der baad dobara koshish karein.`,
      },
      invalid_json: {
        title: () => 'Ghalat JSON jawab',
        message: () =>
          'Server ne HTTP 200 diya, lekin jawab sahi JSON format mein nahi tha.',
      },
      missing_answer: {
        title: () => '"answer" field nahi mili',
        message: () =>
          'Server ne JSON bheja, magar us mein "answer" text mojood nahi tha.',
      },
    },
    camera: {
      title: 'Camera se tasveer lein',
      subtitle: 'Camera janwar ki taraf karein aur saaf tasveer lein.',
      switchCamera: 'Camera badlein',
      capture: 'Tasveer kheinchein',
      retake: 'Dobara lein',
      usePhoto: 'Yeh tasveer use karein',
      close: 'Camera band karein',
      permissionDenied:
        'Camera ki ijazat nahi mili. Browser settings mein camera allow kar ke dobara koshish karein.',
      notSupported:
        'Is browser mein camera capture support nahi hota.',
      genericError: 'Camera start nahi ho saka. Dobara koshish karein.',
      starting: 'Camera start ho raha hai...',
    },
    editor: {
      title: 'Tasveer crop aur rotate karein',
      rotateLeft: 'Baein ghumaein',
      rotateRight: 'Daein ghumaein',
      aspectRatio: 'Aspect ratio',
      original: 'Free',
      reset: 'Reset',
      cancel: 'Cancel',
      apply: 'Tabdeeli lagaein',
      applying: 'Save ho raha hai...',
      dragHint: 'Crop badalne ke liye box ya konon ko drag karein.',
      saveError: 'Edited tasveer save nahi ho saki. Dobara koshish karein.',
    },
    batch: {
      addImages: 'Tasveerein add karein',
      dropHint: (remaining, max) =>
        `${max} tak tasveerein drop, browse, paste ya camera se lein (${remaining} jagah baqi).`,
      limitNote: (count, max) => `${count} / ${max} tasveerein`,
      analyzeAll: 'Batch analyze karein',
      stop: 'Rokein',
      clearQueue: 'Queue saaf karein',
      retryFailed: 'Failed dobara bhejein',
      retryOne: 'Dobara',
      progressLabel: (done, total) => `${total} mein se ${done} mukammal`,
      emptyTitle: 'Abhi koi tasveer shamil nahi',
      emptySubtitle:
        '5 tak tasveerein add karein. Yeh ek ek kar ke neeche diye gaye sawaal ke saath bheji jayengi.',
      status: {
        queued: 'Intezar mein',
        analyzing: 'Check ho raha hai...',
        success: 'Mukammal',
        error: 'Nakaam',
      },
      editTooltip: 'Crop & rotate',
      removeTooltip: 'Queue se hataein',
    },
    stats: {
      heading: 'Stats',
      total: 'Kul analyses',
      success: 'Kamyab',
      failed: 'Nakaam',
      avgTime: 'Ausat waqt',
      reset: 'Stats reset',
      resetConfirm: 'Haan reset karein',
      cancel: 'Cancel',
    },
    howItWorks: {
      heading: 'Yeh kaise kaam karta hai',
      steps: [
        {
          title: 'Upload',
          description:
            '10 MB tak ki JPG, PNG, ya WEBP tasveer drop, paste, ya camera se lein.',
        },
        {
          title: 'Analyze',
          description:
            'Zaroorat ho to crop karein, sawaal likhein, aur single ya batch chalayein.',
        },
        {
          title: 'Jawab paein',
          description:
            'Jawab parhein ya sunein, gallery mein mehfooz karein, ya CSV download karein.',
        },
      ],
    },
    gallery: {
      heading: 'Mehfooz Gallery',
      searchPlaceholder: 'Jawab, sawaal, ya file ka naam talash karein...',
      clearSearch: 'Search saaf karein',
      exportCsv: 'CSV export karein',
      clearAll: 'Sab saaf karein',
      confirmClear: 'Haan sab hataein',
      cancel: 'Cancel',
      emptyTitle: 'Abhi koi mehfooz result nahi',
      emptySubtitle:
        'Mukammal hone wale results chhote thumbnail ke saath aapke browser mein save honge.',
      noMatches: 'Search se koi item match nahi hua.',
      noQuestion: 'Koi sawaal nahi poocha gaya',
      deleteItem: 'Delete karein',
      readAloud: 'Parh kar sunaein',
      stopReading: 'Band karein',
      questionPrefix: 'Sawaal:',
      storageWarning:
        'Browser storage bharne ke qareeb hai. Purane items khud hata diye jayenge.',
    },
  },
};
