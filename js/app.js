document.addEventListener('DOMContentLoaded', iniciarApp);

function iniciarApp() {
    //Variables
    const selectCategorias = document.querySelector('#categorias')
    const resultadoDiv = document.querySelector('#resultado')

    if(selectCategorias){
        selectCategorias.addEventListener('change', obtenerPlatillos)
        obtenerCategories();
    }
    const modal = new bootstrap.Modal('#modal', {});

    //HTML Favoritos
    const divFavoritos = document.querySelector('.favoritos');
    if(divFavoritos){
        obtenerFavoritos();
    }//

    function obtenerCategories() {
        const url = 'https://www.themealdb.com/api/json/v1/1/categories.php';

        fetch(url) 
            .then(respuesta => { return respuesta.json() })
            .then(datos => mostrarCategories(datos.categories))
    }

    function mostrarCategories(datos = []) {

        datos.forEach(categoria => {
            const {strCategory} = categoria;
            const option = document.createElement('option')

            option.value = strCategory;             //Value 
            option.textContent = strCategory;       //Texto

            selectCategorias.appendChild(option)
        })
    }

    function obtenerPlatillos(e) {
        const categoria = e.target.value;
        const url = `https://www.themealdb.com/api/json/v1/1/filter.php?c=${categoria}`

        fetch(url)
            .then(respuesta => respuesta.json())
            .then(resultado => mostrarPlatillos(resultado.meals))
    }

    function mostrarPlatillos(platillos =[]) {

        limpiarHTML(resultado);

        //En caso de no haber resultados
        const heading = document.createElement('h2');
        heading.classList.add('text-center','text-black','my-5');
        heading.textContent = platillos.length ? 'Recetas' : 'No hay Recetas';

        resultadoDiv.appendChild(heading)

        platillos.forEach(platillo => {
            const { idMeal, strMeal, strMealThumb } = platillo;

            const platilloDiv = document.createElement('div');
            platilloDiv.classList.add('col-md-4');

            const platilloCard = document.createElement('div');
            platilloCard.classList.add('card','mb-4');

            const platilloImg = document.createElement('img');
            platilloImg.classList.add('card-img-top');
            platilloImg.alt = `Imagen de la receta ${strMeal ?? platillo.title}`;     //Nombre
            platilloImg.src = strMealThumb ?? platillo.img;                //Direccion Imagen

            const platilloCardBody = document.createElement('div');
            platilloCardBody.classList.add('card-body');

            const platilloHead = document.createElement('h3');
            platilloHead.classList.add('card-title','mb-3')
            platilloHead.textContent = strMeal ?? platillo.title;

            const btnPlatillo = document.createElement('button')
            btnPlatillo.classList.add('btn','btn-danger','w-100')
            btnPlatillo.textContent = 'Ver Receta';

            btnPlatillo.dataset.bsToogle = "modal";    //Manda llamar las funciones de bootstrap
            btnPlatillo.dataset.bsTarget = "#modal";    //Conectando

            btnPlatillo.onclick = function() {
                seleccionarReceta(idMeal ?? platillo.id);
            }

            platilloCardBody.appendChild(platilloHead)
            platilloCardBody.appendChild(btnPlatillo)

            platilloCard.appendChild(platilloImg)
            platilloCard.appendChild(platilloCardBody)

            platilloDiv.appendChild(platilloCard)
            resultadoDiv.appendChild(platilloDiv)
        })
    }

    function limpiarHTML(selector) {
        while(selector.firstChild){
            selector.removeChild(selector.firstChild)
        }
    }

    function seleccionarReceta(idPlatillo) {
        const url = `https://themealdb.com/api/json/v1/1/lookup.php?i=${idPlatillo}`

        fetch(url)
            .then(respuesta => respuesta.json())
            .then(receta => mostrarRecetaModal(receta.meals[0]))

    }

    function mostrarRecetaModal(platillo) {
        const { idMeal, strInstructions, strMeal, strMealThumb } = platillo;
        const modalTitle = document.querySelector('.modal .modal-title')
        const modalBody = document.querySelector('.modal .modal-body')
        
        modalTitle.textContent = strMeal;
        modalBody.innerHTML = `
            <img class="img-fluid" src="${strMealThumb}" alt="Receta: ${strMeal}"/>
            <h3 class="my-3">Instrucciones</h3>
            <p>${strInstructions}</p>   
            <h3 class="my-3">Ingredientes y Cantidades</h3>
        `;

        const listGroup = document.createElement('ul');
        listGroup.classList.add('list-group');

        //Mostrar cantidades e ingredientes
        for(let i=1; i<=20; i++){
            //Si hay un ingrediente
            if(platillo[`strIngredient${i}`]){      //strIngredient1,strIngredient2...
                const ingrediente = platillo[`strIngredient${i}`];
                const cantidad = platillo[`strMeasure${i}`]

                const liIngrediente = document.createElement('li');
                liIngrediente.classList.add('list-group-item');
                liIngrediente.textContent = `${ingrediente} - ${cantidad}`;

                listGroup.appendChild(liIngrediente);
            }
        }

        modalBody.appendChild(listGroup);

        //Botones de Cerrar y Favorito
        const modalFooter = document.querySelector('.modal-footer');
        limpiarHTML(modalFooter);

        const btnFavorito = document.createElement('button');
        btnFavorito.classList.add('btn','btn-danger','col')
        btnFavorito.textContent = 'Guardar Favorito';

        // LocalStorage
        btnFavorito.onclick = function() {

            if(existeStorage(idMeal)){  //Si ya existe 
                eliminarFavorito(idMeal);
                btnFavorito.textContent = 'Guardar Favorito';
                mostrarToast('Eliminado Correctamente');
                return;             //Previene que se vuelva a agregar 
            }else{
                btnFavorito.textContent = 'Eliminar Favorito';
                mostrarToast('Guardado Correctamente');
            }

            agregarFavorito({
                id: idMeal,
                title: strMeal,
                img: strMealThumb
            });
        }

        const btnCerrar = document.createElement('button');
        btnCerrar.classList.add('btn','btn-secondary','col')
        btnCerrar.textContent = 'Cerrar';
        btnCerrar.onclick = function() { modal.hide(); }    //Esconder modal

        modalFooter.appendChild(btnFavorito)
        modalFooter.appendChild(btnCerrar)

        //Muestra el modal
        modal.show();
        
    }

    function agregarFavorito(receta) {
        const favoritos = JSON.parse(localStorage.getItem('favoritos')) ?? [];
        localStorage.setItem('favoritos', JSON.stringify([...favoritos, receta]));
    }

    function existeStorage(id) {
        const favoritos = JSON.parse(localStorage.getItem('favoritos')) ?? [];
        return favoritos.some(favorito => favorito.id === id);       //Retorna si almenos alguno cumple la condicion
    }

    function eliminarFavorito(id) {
        const favoritos = JSON.parse(localStorage.getItem('favoritos')) ?? [];
        const nuevosFavoritos = favoritos.filter(favorito => favorito.id !== id);   //Trae todos los diferentes

        localStorage.setItem('favoritos', JSON.stringify(nuevosFavoritos));
    }

    function mostrarToast(mensaje) {
        const toastDiv = document.querySelector('#toast');
        const toastBody = document.querySelector('.toast-body');
        const toast = new bootstrap.Toast(toastDiv);

        toastBody.textContent = mensaje;

        toast.show();
    }

    //HTML Favoritos
    function obtenerFavoritos() {
        const favoritos = JSON.parse(localStorage.getItem('favoritos')) ?? [];
        
        if(favoritos.length) {      //Si hay algo en los favoritos
            mostrarPlatillos(favoritos);
            return;
        }

        const noFavoritos = document.createElement('p');
        noFavoritos.classList.add('fs-4','text-center','font-bold','mt-5');
        noFavoritos.textContent = 'No hay Favoritos aún';

        divFavoritos.appendChild(noFavoritos)
    }
}
