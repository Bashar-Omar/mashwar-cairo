// Replaced by the embedded asset reader in portable builds only.
const Resources = {
  url: (name, attempt = 0) => attempt ? name + '?r=' + attempt : name,
  read: name => fetch(name),
}
