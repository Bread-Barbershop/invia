import { useEditorStore } from '@/shared/store/editorStore/useEditorStore';

export function prepareEditorForSave() {
  const editor = useEditorStore.getState();
  editor.reset();
  editor.updateShareUrl({ title: '결혼식에 초대합니다' });
  editor.addBlock('wedding', 'calendar', 'date', {
    date: '2027-05-22',
    time: '오후 04:00',
  });
  editor.addBlock('wedding', 'place', 'place', {
    placeName: '서울숲',
    placeAddress: '서울특별시 성동구 뚝섬로 273',
  });
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute('open');
  };
}
