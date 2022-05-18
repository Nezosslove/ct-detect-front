import { noop } from '@/common/js/shared';

function fmtEvents (events, callbacks = {}) {
  const self = this;
  const obj = {};

  for (const [key, value] of Object.entries(events)) {
    const [emitEvent, selfEvent] = value.trim().split(/\s+/);
    const selfEventCallback = (self[selfEvent] || noop).bind(self);
    const customEventCallback = callbacks[key] || noop;

    if (selfEvent) {
      obj[key] = function (...args) {
        selfEventCallback(...args);
        customEventCallback(...args);
        self.$emit(emitEvent, ...args);
      };
    } else {
      obj[key] = function (...args) {
        customEventCallback(...args);
        self.$emit(emitEvent, ...args);
      };
    }
  }

  return obj;
}

function createElement (action, container, treeId, treeNode) {
  const { event, icon, title, color, onClick } = action;
  const elementId = `#${event}_action_${treeNode.tId}`;

  // eslint-disable-next-line no-undef
  if ($(elementId).length > 0) {
    return null;
  }

  container.after(`
    <span
      id="${elementId.slice(1)}"
      class="tree-icon ${icon}"
      title="${title}"
      style="color: ${color}"
    >
    </span>
  `);

  // eslint-disable-next-line no-undef
  const $btn = $(elementId);

  if ($btn) {
    $btn.bind('click', () => {
      onClick && onClick(treeId, treeNode);
      return false;
    });
  }

  return $btn;
}

function addActions (actions, treeId, treeNode) {
  if (treeNode.editNameFlag) {
    return;
  }

  actions.forEach(action => {
    const visible = action.show ? Boolean(action.show(treeId, treeNode)) : () => true;

    if (visible) {
      // eslint-disable-next-line no-undef
      createElement(action, $('#' + treeNode.tId + '_span'), treeId, treeNode);
    }
  });
}

function removeActions (actions, treeId, treeNode) {
  actions.forEach(action => {
    // eslint-disable-next-line no-undef
    const el = $(`#${action.event}_action_${treeNode.tId}`);

    if (el) {
      el.unbind().remove();
    }
  });
}

const events = {
  onAsyncError: 'async-error',
  onAsyncSuccess: 'async-success',
  onCheck: 'check __onCheck',
  onClick: 'click',
  onCollapse: 'collapse',
  onDblClick: 'dblClick',
  onDrag: 'drag',
  onDragMove: 'drag-move',
  onDrop: 'drop',
  onExpand: 'expand',
  onMouseDown: 'mousedown',
  onMouseUp: 'mouseup',
  onNodeCreated: 'node-created',
  onRemove: 'remove',
  onRename: 'rename',
  onRightClick: 'right-click'
};

export default function initProps (context) {
  const {
    transform,
    setting,
    labelPropName,
    checkable,
    draggable,
    editable,
    multiple,
    showIcon,
    checkStrictly,
    actions,
    beforeAsync,
    beforeCheck,
    beforeClick,
    beforeCollapse,
    beforeDblClick,
    beforeDrag = () => draggable,
    beforeDragOpen,
    beforeDrop,
    beforeEditName,
    beforeExpand,
    beforeMouseDown,
    beforeMouseUp,
    beforeRemove,
    beforeRename,
    beforeRightClick
  } = context.$props;
  const { callback, ...restOpts } = setting;

  const domActions = {
    addHoverDom: null,
    removeHoverDom: null
  };

  if (actions && actions.length > 0) {
    domActions.addHoverDom = function (...args) {
      addActions(actions, ...args);
    };
    domActions.removeHoverDom = function (...args) {
      removeActions(actions, ...args);
    };
  }

  // checkStrictly

  // eslint-disable-next-line no-undef
  return $.extend(true, {
    data: {
      key: {
        name: labelPropName
      },
      simpleData: {
        enable: transform,
        idKey: 'id',
        pIdKey: 'parentId'
      }
    },
    check: {
      enable: checkable,
      chkStyle: multiple ? 'checkbox' : 'radio',
      radioType: 'all',
      chkboxType: checkStrictly ? { Y: '', N: '' } : { Y: 'ps', N: 'ps' }
    },
    view: {
      selectedMulti: false,
      showIcon,
      ...domActions
    },
    edit: {
      enable: editable || draggable,
      drag: {
        isCopy: false
      },
      showRemoveBtn: false,
      showRenameBtn: false
    },
    callback: {
      beforeAsync,
      beforeCheck,
      beforeClick,
      beforeCollapse,
      beforeDblClick,
      beforeDrag,
      beforeDragOpen,
      beforeDrop,
      beforeEditName,
      beforeExpand,
      beforeMouseDown,
      beforeMouseUp,
      beforeRemove,
      beforeRename,
      beforeRightClick,
      ...fmtEvents.call(context, events, callback)
    }
  }, restOpts);
}
