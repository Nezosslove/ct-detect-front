#!/bin/shName
# 创建软连接
#ln -sf /bin/bash /bin/sh
# 调用的方法名称
method=$1
# registry的url地址
registryURL=$2
# 镜像标签
tag=$3
# 需要部署的系统数组
if [ "$5" = "all" ];then
    systemList=$(ls deploy_config)
elif [ ! "$5" ];then
    echo "systemList部署系统参数为空，默认部署所有系统"
    systemList=$(ls deploy_config)
else
    systemList=$5
    systemList=(${systemList//,/ })
fi
if [ ! "$4" ];then
    echo "========envVal环境变量加载参数为空，默认加载测试环境变量========"
    envVal=test
else
    envVal=$4
fi
echo "================="
echo "打印第1个参数是method名称: $method"
echo "================="
echo "打印第2个参数是registry的url地址: $registryURL"
echo "================="
echo "打印第3个参数是系统标签: $tag"
echo "================="
echo "打印第4个参数是需要部署的系统数组: $4"
for name in ${systemList[@]};do
    echo "系统名称：" $name
done
echo "=================="
systemAll=$(ls deploy_config)
echo "所有的系统名称：$systemAll"
echo "=================="

# yarn打包函数
yarnBuild(){
    # 循环遍历
    for name in ${systemList[@]};do
        if [ "$envVal" != "test" ];then
            yarn build:prod ${name} | tee -a build.log
        else
            yarn build:test ${name} | tee -a build.log
        fi
        result=$(tail -100 build.log | grep 'error Command failed')
        # 判断是否存在该系统
        if [ "$result" != "" ];then
            echo "========maven build失败，请检查错误========"
            exit 8
        fi
    done
    echo "yarn打包完毕"
}

# 镜像打包函数
dockerBuild(){
    # 循环遍历
    for name in ${systemList[@]};do
        result=$(echo $systemAll | grep $name)
        # 判断是否存在该系统
        if [ "$result" != "" ];then
            echo "=================="
            ls
            echo "正在构建镜像：$registryURL:5000/ct-detect/ct-detect-front-${name}:${tag}"
            docker build -f deploy_config/${name}/Dockerfile -t $registryURL:5000/ct-detect/ct-detect-front-${name}:${tag} . | tee -a build.log
            result=$(tail -100 build.log | grep 'tag does not exist')
            # 判断是否报错
            if [ "$result" != "" ];then
                echo "========docker build失败，请检查错误========"
                exit 8
            fi
            docker push $registryURL:5000/ct-detect/ct-detect-front-${name}:${tag}
            echo "=================="
        else
           echo "项目$name不存在，请检查是否写错了"
        fi
    done
    echo "镜像打包完毕"
}

# 项目部署函数
deploy(){
    # 循环遍历
    for name in ${systemList[@]};do
        result=$(echo $systemAll | grep $name)
        # 判断是否存在该系统
        if [ "$result" != "" ];then
            echo "========项目$name正在部署========"
            cd deploy_config/${name}
            sed -i "s/IMAGE_TAG/$tag/" deployment.yml
            sed -i "s/server_ip/$registryURL/" deployment.yml
            kubectl apply -f deployment.yml --record=true
            cd ../..
        else
           echo "项目$name不存在，请检查是否写错了"
        fi
    done
    echo "项目部署完毕"
}

# yarn打包
echo "============准备执行方法==========="
if [ $method = "yarnBuild" ];then
    echo "执行yarnBuild方法"
    yarnBuild
# 镜像构建
elif [ $method = "dockerBuild" ];then
    echo "执行dockerBuild方法"
    dockerBuild
# 部署项目
elif [ $method = "deploy" ];then
    echo "执行deploy方法"
    deploy
else
    echo "不执行任何操作"
fi
