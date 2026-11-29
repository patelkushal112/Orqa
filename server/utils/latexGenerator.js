export const generateLatexDocument = (content) => {
    return `\\documentclass{article}
  \\usepackage[utf8]{inputenc}
  \\usepackage{amsmath}
  \\usepackage{amssymb}
  \\usepackage{enumitem}
  \\usepackage[margin=1in]{geometry}
  
  \\begin{document}
  ${content}
  \\end{document}`;
  };