export function flattenComments(comments = []) {
  const output = [];
  const visit = (items = []) => {
    items.forEach((item) => {
      output.push(item);
      if (Array.isArray(item?.replies) && item.replies.length) {
        visit(item.replies);
      }
    });
  };
  visit(comments);
  return output;
}
