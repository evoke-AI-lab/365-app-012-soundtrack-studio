import { dd365Files } from '../../lib/i18n.ts'

export const design = {
  main: {
    head: 'header#top',
    guide: 'a:guide',
    nav: [
      'nav [data-act="nav:scene"]',
      'nav [data-act="nav:quiz"]',
      'nav [data-act="nav:library"]',
      'nav [data-act="nav:editor"]',
      'a:grade',
    ],
    undo: 'a:lvUndo',
    files: [
      {
        action: 'a:lvFiles',
        caption: dd365Files.main_primary_1,
      },
      {
        action: 'nav [data-act="nav:editor"]>a:files',
        caption: dd365Files.main_primary_2,
      },
    ],
    save: 'a:lvFiles>a:saveProject',
    open: 'nav [data-act="nav:editor"]>a:files>a:openProject',
    alternate: {
      when: '#screen:not(:has([data-act="lvFiles"]))',
      undo: 'a:undo',
      redo: 'a:redo',
      save: 'a:files>a:saveProject',
      open: 'a:files>a:openProject',
      files: [
        {
          action: 'a:files',
          caption: dd365Files.main_alternate_1,
        },
        {
          action: 'a:exportMovie',
          caption: dd365Files.main_alternate_2,
        },
        {
          action: 'a:perform',
          caption: dd365Files.main_alternate_3,
        },
        {
          action: 'nav [data-act="nav:editor"]',
          caption: dd365Files.main_alternate_4,
        },
      ],
    },
  },
  tuner: {
    head: '#app > header.top',
    guide: 'a:_help',
    demo: '.demoLaunch',
    nav: ['a:_tasks', 'a:_project'],
    files: [
      {
        action: 'a:_export',
        caption: dd365Files.tuner_primary_1,
      },
    ],
  },
}
