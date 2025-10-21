const jsonData = async () => {
    return fetch('../data.json')
        .then(r => r.json())
        .then(post => post);
};
class Comments {
    constructor(jsonData, username, userData) {
        this.id = JSON.parse(sessionStorage.getItem('id')) || 5;
        this.isReplying = {
            val: false,
            node: undefined
        };
        this.upvotedComments = JSON.parse(sessionStorage.getItem('upvote')) || [];
        this.downvotedComments = JSON.parse(sessionStorage.getItem('downvote')) || [];
        this.eventFlag = false;
        this.isEditing = {
            val: false,
            node: undefined,
            prevContent: undefined
        };
        this.renderComment = () => {
            const commentNode = document.querySelector('.comments');
            commentNode.innerHTML = '';
            for (let k in this.data.comments) {
                const val = this.data.comments[k];
                commentNode.innerHTML += this.commentCode(val, val?.replies);
            }
            this.events();
            this.displayVotes();
            this.saveToStorage();
        };
        this.commentCode = (val, replies) => {
            let reply = '';
            if (replies) {
                replies.forEach(r => reply += this.commentCode(r));
            }
            return `
      <div class = "comment-${val.id}">
        <div class = "comment">
          <div class = "vote-container">
            <div class = "vote">
              <button class = "upvote upvote-btn-${val.id}" data-id = "${val.id}">
                <img 
                src = "images/icon-plus.svg"
                loading ="eager"
                decoding = "async"
                alt = "upvote button"
                >
              </button>
              <p class = "vote-count">${val.score}</p>
              <button class = "downvote downvote-btn-${val.id}" data-id = "${val.id}">
                <img 
                src = "images/icon-minus.svg"
                loading = "eager"
                decoding = "async"
                alt = "downvote button"
                >
              </button>
            </div>

            ${val.user.username === this.username ? `
              <div class = "btns">
                <button class = "delete" data-id = "${val.id}">
                  <img
                  src = "images/icon-delete.svg"
                  loading = "eager"
                  decoding = "async"
                  aria-hidden = "true"
                  >
                  Delete 
                </button>

                <button class = "edit" data-id = "${val.id}">
                  <img
                  src = "images/icon-edit.svg"
                  loading = "eager"
                  decoding = "async"
                  aria-hidden = "true"
                  >
                  Edit 
                </button>
              </div>
              `
                :
                    `<button class = "reply" data-id = "${val.id}">
                <img src = "images/icon-reply.svg" aria-hidden>
                Reply
              </button>`}
          </div>

          <div class = "comment-body">
            <div class = "comment-head">
              <picture>
                <source srcset = "${val.user.image.webp}" type = "image/webp">
                <source srcset = "${val.user.image.png}" type = "images/png">
                <img src = "${val.user.image.png}">
              </picture>
              <p class = "username">
              ${val.user.username}
              ${val.user.username === this.username ? `
                  <span class = "user">you</span>
                ` : ''}
              </p>
              <p class = "time-of-comment">${val.createdAt}</p>

              ${val.user.username === this.username ? `
              <div class = "btns">
                <button class = "delete" data-id = "${val.id}">
                  <img
                  src = "images/icon-delete.svg"
                  loading = "eager"
                  decoding = "async"
                  aria-hidden = "true"
                  >
                  Delete 
                </button>

                <button class = "edit" data-id = "${val.id}">
                  <img
                  src = "images/icon-edit.svg"
                  loading = "eager"
                  decoding = "async"
                  aria-hidden = "true"
                  >
                  Edit 
                </button>
              </div>
              `
                :
                    `<button class = "reply" data-id = "${val.id}">
                <img src = "images/icon-reply.svg" aria-hidden>
                Reply
              </button>`}
            </div>

            <div class = "comment-content con-${val.id}">
              ${'replyingTo' in val ? '<span class = "replying-to">@' + val.replyingTo + '</span> ' : ''}${val.content}
            </div>
          </div>
        </div>

      ${val.user.username !== this.username ?
                `<div class = "add-comment add-reply reply-${val.id}">
          <div class = "avatar">
            <picture>
              <source srcset="${this.userData.image.webp}" type="image/webp">
              <source srcset="${this.userData.image.png}" type="image/png">
              <img src = "${this.userData.image.png}" alt = "${this.userData.username}} avatar">
            </picture>
          </div>
          <div class = "input">
            <textarea class = "reply-comment"  data-id = "${val.id} autocomplete = "off" data-replying-to = "${val.user.username}">@${val.user.username}</textarea>
          </div>
          <div class = "send-btn">
            <button class = "reply-btn" data-id = "${val.id}">Reply</button>
          </div>
        </div> `
                :
                    ""}

          ${reply && reply.length !== 0 ? '<div class="replies">' + reply + '</div>' : ''}

      </div>
    `;
        };
        this.add = (content) => {
            const comment = {
                id: this.id,
                content,
                createdAt: '0 seconds ago',
                score: 0,
                user: this.userData,
                replies: []
            };
            this.data.comments.push(comment);
            this.id++;
            this.renderComment();
        };
        this.reply = (id, value, replyingTo) => {
            const location = this.getObjectWithMatchingId(id);
            const reply = {
                replyingTo: replyingTo,
                id: this.id,
                content: value.slice(replyingTo.length + 1),
                createdAt: '0 seconds ago',
                score: 0,
                user: this.userData
            };
            const ind = location.index[0];
            if (ind)
                this.data.comments[Number(ind)]?.replies.push(reply);
            this.id++;
            this.renderComment();
        };
        this.edit = (id, btn) => {
            const commentBodyNode = document.querySelector('.con-' + id);
            const span = commentBodyNode.querySelector("span");
            const prevComment = commentBodyNode?.innerText;
            const status = this.getObjectWithMatchingId(id);
            let replyingTo;
            if (span)
                replyingTo = span.innerText;
            const d = () => {
                const ta = commentBodyNode.querySelector('.ta-update');
                const btn = commentBodyNode.querySelector('.update');
                ta.addEventListener('input', () => {
                    if (replyingTo)
                        ta.value = replyingTo + ta.value.slice(replyingTo.length);
                });
                btn.addEventListener('click', () => {
                    const charExist = ta.value.split('').some(c => c !== ' ');
                    if (replyingTo && ta.value.length > replyingTo.length) {
                        if (status.type === 'reply' && charExist) {
                            const [s, k] = status.index;
                            if (s && this.data.comments[+s] && k && this.data.comments[+s].replies[+k])
                                this.data.comments[+s].replies[+k].content = ta.value.slice(replyingTo.length);
                            this.renderComment();
                            this.isEditing.val = false;
                            this.isEditing.node = undefined;
                        }
                    }
                    else if (ta.value.length > 0 && charExist) {
                        if (status.type === 'comment' && ta.value.length > 0) {
                            const ind = status.index[0];
                            if (ind)
                                this.data.comments[+ind].content = ta.value;
                            this.renderComment();
                            this.isEditing.val = false;
                            this.isEditing.node = undefined;
                        }
                    }
                });
            };
            if (!this.isEditing.val) {
                this.isEditing.prevContent = prevComment;
                commentBodyNode.innerHTML = `
        <textarea class = "ta-update" autocomplete = "off">${prevComment}</textarea>
        <button class = "update">Update</button>
      `;
                btn.textContent = "Close";
                d();
                this.isEditing.val = true;
                this.isEditing.node = btn;
            }
            else if (this.isEditing.node === btn) {
                if (status.type === 'reply') {
                    const [s, k] = status.index;
                    if (s && this.data.comments[+s] && k && this.data.comments[+s].replies[+k])
                        commentBodyNode.innerHTML = `<span class = "replying-to">@${this.data.comments[+s].replies[+k].replyingTo}</span> ` + this.data.comments[+s].replies[+k].content;
                }
                else if (status.type === 'comment') {
                    const ind = status.index[0];
                    if (ind)
                        commentBodyNode.innerHTML = this.data.comments[+ind].content;
                }
                btn.innerHTML = `
          <img
            src = "images/icon-edit.svg"
            loading = "eager"
            decoding = "async"
            aria-hidden = "true"
            >
            Edit 
        `;
                this.isEditing.val = false;
                this.isEditing.node = undefined;
            }
            else if (this.isEditing.node && this.isEditing.node !== btn) {
                const dtst = this.isEditing.node.dataset.id;
                document.querySelector('.con-' + dtst).innerHTML = this.isEditing.prevContent;
                this.isEditing.node.innerHTML = `
        <img
          src = "images/icon-edit.svg"
          loading = "eager"
          decoding = "async"
          aria-hidden = "true"
          >
          Edit 
      `;
                this.isEditing.node = undefined;
                this.isEditing.val = false;
                this.isEditing.prevContent = undefined;
                this.edit(id, btn);
            }
        };
        this.getObjectWithMatchingId = (id) => {
            let returnValue;
            for (let [k, v] of Object.entries(this.data.comments)) {
                if (v.id === id) {
                    returnValue = {
                        index: [k],
                        type: 'comment'
                    };
                    break;
                }
                else if (v.replies) {
                    for (let key in v.replies) {
                        if (v.replies[key].id === id) {
                            returnValue = {
                                index: [k, key],
                                type: 'reply'
                            };
                            break;
                        }
                    }
                }
            }
            return returnValue;
        };
        this.delete = (id) => {
            const deleteModal = document.querySelector('.modal');
            deleteModal.style.display = "flex";
            document.body.style.overflowY = "hidden";
            const buttons = deleteModal.querySelectorAll('button');
            function closeModal() {
                deleteModal.style.display = "none";
                document.body.style.overflowY = "auto";
            }
            if (!this.eventFlag) {
                const deleteHandler = () => {
                    this.deleteEvent(id, closeModal);
                    buttons[0]?.removeEventListener('click', closeModal);
                    buttons[1]?.removeEventListener('click', deleteHandler);
                    deleteModal.removeEventListener('click', deleteModalHandler);
                };
                const deleteModalHandler = (e) => {
                    e.stopPropagation();
                    if (e.target === deleteModal) {
                        closeModal();
                    }
                };
                buttons[0]?.addEventListener('click', closeModal);
                buttons[1]?.addEventListener('click', deleteHandler);
                deleteModal.addEventListener('click', deleteModalHandler);
                this.eventFlag = true;
            }
        };
        this.deleteEvent = (id, closeModal) => {
            const index = this.getObjectWithMatchingId(id);
            const first = index.index[0];
            const second = index.index[1];
            if (second) {
                this.data.comments[+first].replies.splice(+second);
            }
            else {
                this.data.comments.splice(+first);
            }
            this.renderComment();
            closeModal();
            this.eventFlag = false;
        };
        this.vote = (id, type) => {
            const location = this.getObjectWithMatchingId(id);
            let arr;
            let oppArr;
            if (type === 'upvote') {
                arr = this.upvotedComments;
                oppArr = this.downvotedComments;
            }
            else {
                arr = this.downvotedComments;
                oppArr = this.upvotedComments;
            }
            if (location.type === 'comment') {
                if (type === 'upvote') {
                    if (arr.includes(id)) {
                        this.data.comments[+location.index[0]].score--;
                    }
                    else {
                        if (oppArr.includes(id))
                            this.data.comments[+location.index[0]].score += 2;
                        else
                            this.data.comments[+location.index[0]].score++;
                    }
                }
                else {
                    if (arr.includes(id)) {
                        this.data.comments[+location.index[0]].score++;
                    }
                    else {
                        if (oppArr.includes(id))
                            this.data.comments[+location.index[0]].score -= 2;
                        else
                            this.data.comments[+location.index[0]].score--;
                    }
                }
            }
            else {
                if (type === 'upvote') {
                    if (arr.includes(id)) {
                        this.data.comments[+location.index[0]].replies[+location.index[1]].score--;
                    }
                    else {
                        if (oppArr.includes(id))
                            this.data.comments[+location.index[0]].replies[+location.index[1]].score += 2;
                        else
                            this.data.comments[+location.index[0]].replies[+location.index[1]].score++;
                    }
                }
                else {
                    if (arr.includes(id)) {
                        this.data.comments[+location.index[0]].replies[+location.index[1]].score++;
                    }
                    else {
                        if (oppArr.includes(id))
                            this.data.comments[+location.index[0]].replies[+location.index[1]].score -= 2;
                        else
                            this.data.comments[+location.index[0]].replies[+location.index[1]].score--;
                    }
                }
            }
            if (arr.includes(id)) {
                arr.splice(arr.indexOf(id), 1);
            }
            else {
                if (oppArr.includes(id)) {
                    oppArr.splice(oppArr.indexOf(id), 1);
                    arr.push(id);
                }
                else {
                    arr.push(id);
                }
            }
            this.renderComment();
        };
        this.displayVotes = () => {
            const upvote = document.querySelectorAll('.upvote');
            const downvote = document.querySelectorAll('.downvote');
            const votes = [upvote, downvote];
            votes.forEach(v => {
                v.forEach(btn => {
                    btn.querySelector('img')?.classList.remove('voted');
                });
            });
            const votesArr = [this.upvotedComments, this.downvotedComments];
            votesArr.forEach((arr, index) => {
                let type;
                if (index === 0)
                    type = 'upvote';
                else
                    type = 'downvote';
                arr.forEach(id => {
                    document.querySelector(`.${type}-btn-${id} img`)?.classList.add('voted');
                });
            });
        };
        this.saveToStorage = () => {
            sessionStorage.setItem('data', JSON.stringify(this.data));
            sessionStorage.setItem('id', this.id.toString());
            sessionStorage.setItem('upvote', JSON.stringify(this.upvotedComments));
            sessionStorage.setItem('downvote', JSON.stringify(this.downvotedComments));
        };
        this.data = JSON.parse(sessionStorage.getItem('data')) || jsonData;
        this.username = username;
        this.userData = userData;
        this.renderComment();
    }
    static async factory() {
        jsonData().then(res => {
            new Comments(res, res.currentUser.username, res.currentUser);
        });
    }
    events() {
        const sendBtn = document.getElementById('send-btn');
        const addCommentTA = document.getElementById('add-comment-ta');
        sendBtn.addEventListener('click', () => {
            const hasChar = addCommentTA.value.split('').some(c => c !== ' ');
            if (addCommentTA.value.length > 0 && hasChar) {
                this.add(addCommentTA.value);
                addCommentTA.value = '';
            }
        });
        const replyBtn = document.querySelectorAll('.reply');
        replyBtn.forEach(btn => {
            btn.addEventListener('click', () => {
                const id = Number(btn.dataset.id);
                const elem = document.querySelector('.reply-' + id);
                if (this.isReplying.val && this.isReplying.node) {
                    this.isReplying.node.style.display = "none";
                    if (this.isReplying.node !== elem) {
                        elem.style.display = "grid";
                        this.isReplying.node = elem;
                    }
                    else {
                        this.isReplying.val = false;
                        this.isReplying.node = undefined;
                    }
                }
                else {
                    elem.style.display = "grid";
                    this.isReplying.val = true;
                    this.isReplying.node = elem;
                }
            });
        });
        const mainReplyTextAreas = document.querySelectorAll('.reply-comment');
        const mainReplyBtns = document.querySelectorAll('.reply-btn');
        mainReplyTextAreas.forEach((t, index) => {
            mainReplyBtns[index].disabled = true;
            t.addEventListener('input', () => {
                if (t.value.length === t.dataset.replyingTo.length)
                    mainReplyBtns[index].disabled = true;
                else
                    mainReplyBtns[index].disabled = false;
                const replyingTo = t.dataset.replyingTo;
                t.value = '@' + replyingTo + t.value.slice(replyingTo.length + 1);
                t.style.height = "auto";
                t.style.height = t.scrollHeight + 'px';
            });
        });
        mainReplyBtns.forEach((b, index) => {
            b.addEventListener('click', () => {
                const id = Number(b.dataset.id);
                const val = mainReplyTextAreas[index].value;
                this.reply(id, val, mainReplyTextAreas[index].dataset.replyingTo);
            });
        });
        const editBtn = document.querySelectorAll('.edit');
        editBtn.forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.dataset.id;
                this.edit(Number(id), btn);
            });
        });
        const deleteBtns = document.querySelectorAll('.delete');
        deleteBtns.forEach(node => {
            node.addEventListener('click', () => {
                const id = node.dataset.id;
                this.delete(+id);
            });
        });
        const upvote = document.querySelectorAll('.upvote');
        const downvote = document.querySelectorAll('.downvote');
        const votes = [upvote, downvote];
        votes.forEach((v, index) => {
            let type;
            if (index === 0)
                type = 'upvote';
            else
                type = 'downvote';
            v.forEach(btn => {
                btn.addEventListener('click', () => {
                    const id = btn.dataset.id;
                    this.vote(+id, type);
                });
            });
        });
    }
}
Comments.factory();
export {};
//# sourceMappingURL=main.js.map