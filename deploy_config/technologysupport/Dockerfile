# 设置继承基础镜像
FROM nginx:1.21.6-alpine-perl
# 把相关文件放进去docker容器
ADD technologysupportfiles/appagreement.html /html/dist/technologysupport/appagreement.html
ADD technologysupportfiles/appprivacy.html /html/dist/technologysupport/appprivacy.html
# 使用自定义配置文件
ADD deploy_config/technologysupport/nginx.conf /etc/nginx/nginx.conf
# 将日志信息挂在到 docker 日志输出
RUN ln -sf /dev/stdout /var/log/nginx/access.log \
     && ln -sf /dev/stderr /var/log/nginx/error.log
# 映射端口
EXPOSE 31090
# 定义输出命令
CMD ["nginx", "-g", "daemon off;","-c","/etc/nginx/nginx.conf"]
