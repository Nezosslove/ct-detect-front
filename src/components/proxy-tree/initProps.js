export function noop () {}

export function isEmptyArray (val) {
  return !Array.isArray(val) || val.length === 0;
}

function fmtEvents (events, callbacks = {}) {
  const self = this;
  const obj = Object.create(null);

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
  onCheck: 'check __onNodeCheck',
  onClick: 'click __onNodeClick',
  onDrag: 'drag',
  onDragMove: 'drag-move',
  onDrop: 'drop',
  onExpand: 'expand'
};

export default function initProps (context) {
  const {
    transform,
    setting,
    labelPropName,
    checkable,
    editable,
    draggable,
    multiple,
    showIcon,
    checkStrictly,
    showLine,
    actions
  } = context.$props;
  const { callback = Object.create(null), ...restOpts } = setting;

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

  const _callback = Object.assign(
    Object.create(null),
    callback,
    fmtEvents.apply(context, [events, callback]),
    {
      beforeClick: (treeId, treeNode, clickFlag) => {
        if (treeNode.nocheck || treeNode.chkDisabled || treeNode.disabled) {
          return false;
        }
        return callback.beforeClick ? callback.beforeClick(treeId, treeNode, clickFlag) : true;
      }
    }
  );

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
      enable: multiple || checkable,
      chkStyle: multiple ? 'checkbox' : 'radio',
      radioType: 'all',
      chkboxType: checkStrictly ? { Y: '', N: '' } : { Y: 'ps', N: 'ps' }
    },
    view: {
      selectedMulti: false,
      showIcon,
      showLine,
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
    callback: _callback
  }, restOpts);
}
