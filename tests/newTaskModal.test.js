const path = require('path');
const { JSDOM } = require('jsdom');

const HTML_PATH = path.resolve(__dirname, '../public/index.html');

async function loadPage() {
  const dom = await JSDOM.fromFile(HTML_PATH, { runScripts: 'dangerously' });
  return dom;
}

function click(element) {
  element.dispatchEvent(new element.ownerDocument.defaultView.MouseEvent('click', { bubbles: true }));
}

describe('New Task modal', () => {
  let dom;
  let document;

  beforeEach(async () => {
    dom = await loadPage();
    document = dom.window.document;
  });

  test('modal is hidden on initial load', () => {
    const overlay = document.getElementById('taskModalOverlay');
    expect(overlay.classList.contains('hidden')).toBe(true);
  });

  test('clicking "+ New Task" reveals the modal with all expected fields', () => {
    click(document.getElementById('newTaskBtn'));

    const overlay = document.getElementById('taskModalOverlay');
    expect(overlay.classList.contains('hidden')).toBe(false);

    expect(document.getElementById('taskTitleInput')).not.toBeNull();
    expect(document.getElementById('taskDescriptionInput')).not.toBeNull();
    expect(document.getElementById('taskTagsInput')).not.toBeNull();

    const creatorOptions = Array.from(document.getElementById('taskCreatorSelect').options).map(o => o.value);
    expect(creatorOptions).toEqual(
      expect.arrayContaining(['Shannon', 'Jake Trower', 'Kanurya', 'Christine Wang', 'Saalzhi Bhalla', 'Varun Rau', 'Lisa Fan'])
    );

    const assigneeOptions = Array.from(document.getElementById('taskAssigneeSelect').options).map(o => o.value);
    expect(assigneeOptions).toEqual(expect.arrayContaining(['Unassigned', 'Shannon']));

    const typeOptions = Array.from(document.getElementById('taskTypeSelect').options).map(o => o.value);
    expect(typeOptions).toEqual(['Engineering', 'Design', 'Marketing', 'Product', 'QA']);
  });

  test('clicking Cancel hides the modal and does not add a card', () => {
    const boardCardsBefore = document.querySelectorAll('.card').length;

    click(document.getElementById('newTaskBtn'));
    click(document.getElementById('cancelTaskBtn'));

    expect(document.getElementById('taskModalOverlay').classList.contains('hidden')).toBe(true);
    expect(document.querySelectorAll('.card').length).toBe(boardCardsBefore);
  });

  test('submitting with an empty title keeps the modal open and shows a validation error', () => {
    const boardCardsBefore = document.querySelectorAll('.card').length;

    click(document.getElementById('newTaskBtn'));
    document.getElementById('taskTitleInput').value = '   ';
    document.getElementById('newTaskForm').dispatchEvent(
      new dom.window.Event('submit', { bubbles: true, cancelable: true })
    );

    expect(document.getElementById('taskModalOverlay').classList.contains('hidden')).toBe(false);
    expect(document.getElementById('taskTitleError').classList.contains('hidden')).toBe(false);
    expect(document.querySelectorAll('.card').length).toBe(boardCardsBefore);
  });

  test('submitting valid data creates a new card in the "No Status" column and closes the modal', () => {
    click(document.getElementById('newTaskBtn'));

    document.getElementById('taskTitleInput').value = 'Write onboarding docs';
    document.getElementById('taskDescriptionInput').value = 'Draft the new engineer onboarding guide';
    document.getElementById('taskTagsInput').value = 'Docs, Important';
    document.getElementById('taskCreatorSelect').value = 'Shannon';
    document.getElementById('taskAssigneeSelect').value = 'Jake Trower';
    document.getElementById('taskTypeSelect').value = 'Product';

    document.getElementById('newTaskForm').dispatchEvent(
      new dom.window.Event('submit', { bubbles: true, cancelable: true })
    );

    expect(document.getElementById('taskModalOverlay').classList.contains('hidden')).toBe(true);

    const firstColumnCards = document.querySelector('.column .cards');
    const newCard = firstColumnCards.querySelector('.card');
    expect(newCard.textContent).toContain('Write onboarding docs');
    expect(newCard.textContent).toContain('Docs');
    expect(newCard.textContent).toContain('Important');
    expect(newCard.textContent).toContain('Jake Trower');
    expect(newCard.textContent).toContain('Product');
    expect(newCard.textContent).toContain('Created by: Shannon');
  });

  test('pressing Escape while the modal is open closes it', () => {
    click(document.getElementById('newTaskBtn'));
    expect(document.getElementById('taskModalOverlay').classList.contains('hidden')).toBe(false);

    document.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

    expect(document.getElementById('taskModalOverlay').classList.contains('hidden')).toBe(true);
  });
});
