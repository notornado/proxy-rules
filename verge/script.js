// 与 groups.yaml、rules.yaml、merge.yaml 一起使用。保留订阅规则顺序。
function splitAI(config) {
  config.rules = config.rules.map(function (rule) {
    if (!/,AI(,no-resolve)?$/.test(rule)) return rule;
    var group = /^PROCESS-NAME,Claude/i.test(rule) ? "Claude" : "其他 AI";
    return rule.replace(/,AI(,no-resolve)?$/, "," + group + "$1");
  });
  config["proxy-groups"] = config["proxy-groups"].filter(function (group) {
    return group.name !== "AI";
  });
  return config;
}

function main(config, profileName) {
  return splitAI(config);
}
