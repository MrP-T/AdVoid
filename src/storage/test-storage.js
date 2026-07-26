// AdVoid v2 - Test Storage Mock

let memory = {};


const chrome = {

    storage: {

        local: {

            async get(key) {

                return memory;

            },


            async set(data) {

                memory = {
                    ...memory,
                    ...data
                };

            }

        }

    }

};


export {
    chrome
};
